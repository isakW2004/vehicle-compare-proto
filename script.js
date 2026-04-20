const EPA_API = "https://fueleconomy.gov/ws/rest/";
var ebikes;
var currentVehicle;
var dailyBike;
var dailyCity;
var dailyHwy;
var columns = [];
var lowestCostVehicle;

class Vehicle {
  constructor() {

  }
  getAnnualCost() {
    if (this.isPlugInHybrid) {
      var _phev = {};
      var cityHwyRatio = dailyCity / (dailyCity + dailyHwy);
      var estRange = (this.electricRangeCity * cityHwyRatio) + (this.electricRangeHwy * (1 - cityHwyRatio));
      _phev.dailyCityElectricity = (estRange > dailyCity + dailyHwy) ? (dailyCity * cityHwyRatio) : dailyCity;
      _phev.dailyHwyElectricity = (estRange > dailyCity + dailyHwy) ? (dailyHwy * (1 - cityHwyRatio)) : dailyHwy;
      _phev.dailyCityGas = dailyCity - _phev.dailyCityElectricity;
      _phev.dailyHwyGas = dailyHwy - _phev.dailyHwyElectricity;
      return ((this.highwayMileCost * _phev.dailyHwyGas + this.cityMileCost * _phev.dailyCityGas + this.cityElectricMileCost * _phev.dailyCityElectricity + this.highwayElectricMileCost * _phev.dailyHwyElectricity) * 365.25);
    }
    var isEbike = this instanceof ElectricBike;
    return (((!isEbike) ? (this.highwayMileCost * dailyHwy + this.cityMileCost * dailyCity) :
      (this.cityMileCost * dailyBike)) * 365.25)
  }
  getAnnualEmissions() {
    if (this instanceof ElectricBike) {
      console.log(this.cityKwHmi);
      return { value: dailyBike / this.cityKwHMi * 0.8842 * 365.25, type: "Upstream" };
    } else if (this.isPlugInHybrid) {
      var _phev = {};
      var cityHwyRatio = dailyCity / (dailyCity + dailyHwy);
      var estRange = (this.electricRangeCity * cityHwyRatio) + (this.electricRangeHwy * (1 - cityHwyRatio));
      _phev.dailyCityElectricity = (estRange > dailyCity + dailyHwy) ? (dailyCity * cityHwyRatio) : dailyCity;
      _phev.dailyHwyElectricity = (estRange > dailyCity + dailyHwy) ? (dailyHwy * (1 - cityHwyRatio)) : dailyHwy;
      _phev.dailyCityGas = dailyCity - _phev.dailyCityElectricity;
      _phev.dailyHwyGas = dailyHwy - _phev.dailyHwyElectricity;
      return { value: (((_phev.dailyCityElectricity / this.cityKwHMi + _phev.dailyHwyElectricity / this.highwayKwHMi) * 0.8842) + ((_phev.dailyCityGas / this.cityMPG + _phev.dailyHwyGas / this.highwayMPG) * 19.59248)) * 365.25, type: "Combined" };
    } else {
      switch (this.fuelType) {
        case "Electricity":
          return { value: (dailyCity / this.cityKwHMi + dailyHwy / this.highwayKwHMi) * 0.8842 * 365.25, type: "Upstream" }
          break;
        case "Regular Gasoline":
        case "Midgrade Gasoline":
        case "Premium Gasoline":
          return { value: (dailyCity / this.cityMPG + dailyHwy / this.highwayMPG) * 19.59248 * 365.25, type: "Tailpipe" };
          break;
        case "Diesel":
          return { value: (dailyCity / this.cityMPG + dailyHwy / this.highwayMPG) * 22.44306 * 365.25, type: "Tailpipe" }
      }
    }
  }
  getFullModel() {
    return this.year + " " + this.make + " " + this.model
  }
}

class ElectricBike extends Vehicle {
  constructor(data, price) {
    super();
    this.price = parseInt(price);
    this.make = data.make;
    this.model = data.model;
    this.newPrice = data.price;
    this.fuelType = "Electricity";
    this.cityKwHMi = data.range.mixed / data.batteryCapacity;
    this.cityMPG = 33.7 * this.cityKwHMi - 0.169;
    this.cityMileCost = fuelPrices.electric / this.cityKwHMi;
    if (data.minYear == data.maxYear) {
      this.year = data.minYear
    } else {
      this.year = data.minYear + "-" + data.maxYear;
    }
    this.options = data.text;
    this.type = data.type;
  }
}

class MotorVehicle extends Vehicle {
  constructor(epaResponse, price) {
    super();
    this.price = parseInt(price);
    this.make = epaResponse.make;
    this.model = epaResponse.model;
    this.year = parseInt(epaResponse.year);
    this.fuelType = epaResponse.fuelType1;
    this.isPlugInHybrid = epaResponse.fuelType2 == "Electricity";
    this.cityMPG = parseInt(epaResponse.city08);
    this.highwayMPG = parseInt(epaResponse.highway08);
    this.cityKwHMi = 100 / parseInt(epaResponse.cityE);
    this.options = epaResponse.trany;
    this.highwayKwHMi = 100 / parseInt(epaResponse.highwayE);
    if (this.isPlugInHybrid) {
      this.cityElectricMileCost = fuelPrices.electric / this.cityKwHMi;
      this.highwayElectricMileCost = fuelPrices.electric / this.highwayKwHMi;
      this.electricRangeCity = epaResponse.rangeCityA;
      this.electricRangeHwy = epaResponse.rangeHwyA;
      this.cityMPGE = epaResponse.cityA08;
      this.highwayMPGE = epaResponse.highwayA08;
    }
    switch (this.fuelType) {
      case "Electricity":
        this.cityMileCost = fuelPrices.electric / this.cityKwHMi;
        this.highwayMileCost = fuelPrices.electric / this.highwayKwHMi;
        break;
      case "Regular Gasoline":
        this.cityMileCost = fuelPrices.regular / this.cityMPG;
        this.highwayMileCost = fuelPrices.regular / this.highwayMPG;
        break;
      case "Midgrade Gasoline":
        this.cityMileCost = fuelPrices.midgrade / this.cityMPG;
        this.highwayMileCost = fuelPrices.midgrade / this.highwayMPG;
        break;
      case "Premium Gasoline":
        this.cityMileCost = fuelPrices.premium / this.cityMPG;
        this.highwayMileCost = fuelPrices.premium / this.highwayMPG;
        break;
      default:
        this.cityMileCost = fuelPrices.diesel / this.cityMPG;
        this.highwayMileCost = fuelPrices.diesel / this.highwayMPG;
    }
  }
}

class VehicleSelector {
  constructor(isCurrent) {
    this.isCurrent = isCurrent;
    this.root = document.createElement("div");
    this.root.classList.add("select-row");
    this.selects = {};
    this.selects.typeSelect = document.createElement("select");
    this.selects.yearSelect = document.createElement("select");
    this.selects.makeSelect = document.createElement("select");
    this.selects.modelSelect = document.createElement("select");
    this.selects.optionSelect = document.createElement("select");
    this.selects.priceSelect = document.createElement("input");
    this.selects.priceSelect.type = "number";
    for (var key of Object.keys(this.selects)) {
      this.root.appendChild(this.selects[key]);
      this.selects[key].hidden = true;
      this.selects[key].dataset.fieldType = key;
    }
    this.selects.typeSelect.hidden = false;
    this._constructOptions([
      { text: "Motor Vehicle", value: "motor" },
      { text: "Electric Bike/Scooter", value: "ebike" }
    ], this.selects.typeSelect, true)
    this.root.addEventListener(
      "change",
      (e) => this._handleChange(e, this)
    );
  }
  _constructOptions(options, parentEl, motorVehicle) {
    parentEl.innerHTML = "";
    var optionEl = document.createElement("option");
    optionEl.innerText = "Choose One";
    optionEl.setAttribute("value", "");
    parentEl.appendChild(optionEl)
    if (motorVehicle) {
      if (options.length) {
        for (var option of options) {
          var optionEl = document.createElement("option");
          optionEl.innerText = option.text;
          optionEl.setAttribute("value", option.value);
          parentEl.appendChild(optionEl)
        }
      } else {
        var optionEl = document.createElement("option");
        optionEl.innerText = options.text;
        optionEl.setAttribute("value", options.value);
        parentEl.appendChild(optionEl)
      }
    } else {
      for (var i = 0; i < options.length; i++) {
        var optionEl = document.createElement("option");
        optionEl.innerText = options[i].text;
        optionEl.setAttribute("value", i);
        parentEl.appendChild(optionEl)
      }
    }
  }
  _handleChange(e, selector) {
    if (e.target.dataset.fieldType == "typeSelect") {
      selector.selects.makeSelect.hidden = true;
      selector.selects.modelSelect.hidden = true;
      selector.selects.optionSelect.hidden = true;
      selector.selects.yearSelect.hidden = true;
      if (e.target.value == "motor") {
        getMotorVehicleMenuOptions("year").then((options) => {
          selector._constructOptions(options.menuItem, selector.selects.yearSelect, true);
          selector.selects.yearSelect.hidden = false;
        });
      } else {
        getEbikes().then((ebikes) => {
          selector._constructOptions(ebikes, selector.selects.makeSelect, false);
          selector.selects.makeSelect.hidden = false;
        });
      }
    } else if (selector.selects.typeSelect.value == "motor") {
      switch (e.target.dataset.fieldType) {
        case "yearSelect":
          getMotorVehicleMenuOptions("make?year=" + e.target.value).then((options) => {
            selector._constructOptions(options.menuItem, selector.selects.makeSelect, true);
            selector.selects.makeSelect.hidden = false;
          });
          selector.year = e.target.value;
          selector.selects.modelSelect.hidden = true;
          selector.selects.optionSelect.hidden = true;
          this.year = e.target.value;
          break;
        case "makeSelect":
          getMotorVehicleMenuOptions("model?year=" + selector.year + "&make=" + e.target.value).then((options) => {
            selector._constructOptions(options.menuItem, selector.selects.modelSelect, true);
            selector.selects.modelSelect.hidden = false;
          });
          selector.selects.optionSelect.hidden = true;
          this.make = e.target.value;
          break;
        case "modelSelect":
          getMotorVehicleMenuOptions("options?year=" + selector.year + "&make=" + selector.make + "&model=" + e.target.value).then((options) => {
            selector._constructOptions(options.menuItem, selector.selects.optionSelect, true);
            selector.selects.optionSelect.hidden = false;
          });
          this.model = e.target.model;
          break;
        case "optionSelect":
          if (this.isCurrent) {
            getMotorVehicle(e.target.value, 0).then((vehicle) => { selector.onSelected(vehicle); console.log(vehicle) });
          } else {
            selector.selects.priceSelect.hidden = false;
          }
          break;
        case "priceSelect":
          getMotorVehicle(selector.selects.optionSelect.value, e.target.value).then((vehicle) => { selector.onSelected(vehicle); console.log(vehicle) });
          break;
      }
    } else {
      switch (e.target.dataset.fieldType) {
        case "makeSelect":
          selector._constructOptions(ebikes[e.target.value].models, selector.selects.modelSelect, false);
          selector.selects.modelSelect.hidden = false;
          selector.selects.optionSelect.hidden = true;
          selector.selects.yearSelect.hidden = true;
          break;
        case "modelSelect":
          selector._constructOptions(ebikes[selector.selects.makeSelect.value].models[e.target.value].options, selector.selects.optionSelect, false);
          selector.selects.optionSelect.hidden = false;
          selector.selects.yearSelect.hidden = true;
          break;
        case "optionSelect":
          if (selector.isCurrent) {
            selector.onSelected(new ElectricBike(ebikes[selector.selects.makeSelect.value].models[selector.selects.modelSelect.value].options[e.target.value]), 0);
          } else {
            selector.selects.priceSelect.hidden = false;
          }
          selector.selects.priceSelect.value = ebikes[selector.selects.makeSelect.value].models[selector.selects.modelSelect.value].options[selector.selects.optionSelect.value].price;
          break;
        case "priceSelect":
          selector.onSelected(new ElectricBike(ebikes[selector.selects.makeSelect.value].models[selector.selects.modelSelect.value].options[selector.selects.optionSelect.value], e.target.value));
      }
    }
  }
}

async function getMotorVehicle(id, price) {
  var response = await getJSON(EPA_API + "vehicle/" + id);
  var vehicle = new MotorVehicle(response, price);
  return vehicle;
}

var fuelPrices;

async function getMotorVehicleMenuOptions(params) {
  return await getJSON(EPA_API + "vehicle/menu/" + params);
}

async function getFuelPrices() {
  return await getJSON("https://fueleconomy.gov/ws/rest/fuelprices");
}

async function getJSON(url) {
  return await $.getJSON(url);
}

function sortOptions(arr) {
  arr.sort((a, b) => {
    if (a.text.toUpperCase() > b.text.toUpperCase()) {
      return 1;
    } else {
      return -1;
    }
  });
}

async function getEbikes() {
  if (!ebikes) {
    ebikes = await getJSON("ebikes.json");
    sortOptions(ebikes);
    for (var make of ebikes) {
      sortOptions(make.models)
      for (var model of make.models) {
        sortOptions(model.options)
      }
    }
  }
  return ebikes;
}

async function beginSetup() {
  fuelPrices = await getFuelPrices();
  switchTabs("setup-tab");
  var currentVehicleSelect = new VehicleSelector(true);
  document.getElementById("initial-vehicle-selector").appendChild(currentVehicleSelect.root);
  currentVehicleSelect.onSelected = (vehicle) => {
    currentVehicle = vehicle;
    document.getElementById("initial-vehicle-selector").innerText = vehicle.getFullModel();
  }
  document.getElementById("same-bike-miles").addEventListener("change", (e) => {
    document.getElementById("bike").parentElement.hidden = !e.target.checked;
  });
}

function finishSetup() {
  if (currentVehicle && !isNaN(document.getElementById("hwy").valueAsNumber) && !isNaN(document.getElementById("city").valueAsNumber) && (!document.getElementById("same-bike-miles").checked || !isNaN(document.getElementById("bike").valueAsNumber))) {
    dailyCity = document.getElementById("city").valueAsNumber;
    dailyHwy = document.getElementById("hwy").valueAsNumber;
    dailyBike = (isNaN(document.getElementById("bike").valueAsNumber)) ? dailyCity + dailyHwy : document.getElementById("bike").valueAsNumber;
    var currentColumn = new VehicleInfoColumn(currentVehicle);
    document.getElementById("main-tab-container").appendChild(currentColumn.root);
    switchTabs("main-tab");
  } else {
    document.getElementById("setup-error-text").innerText = (currentVehicle) ? "Invalid Miles" : "Select a vehicle";
  }
}

function switchTabs(tabId) {
  var oldTab = document.querySelector(".tab:not(.tab--hidden");
  var newTab = document.getElementById(tabId);
  oldTab.classList.add("tab--hiding");
  setTimeout(function() {
    oldTab.classList.add("tab--hidden");
    oldTab.classList.remove("tab--hiding");
    newTab.classList.remove("tab--hidden");
    newTab.classList.add("tab--appearing");
    setTimeout(function() {
      newTab.classList.remove("tab--appearing");
    }, 250)
  }, 250)
}

class VehicleInfoColumn {
  constructor(vehicle) {
    this.vehicle = vehicle;
    this.root = document.createElement("div");
    this.root.classList.add("card");
    this.isEbike = vehicle instanceof ElectricBike;
    if (this.vehicle.isPlugInHybrid) {
      this._phev = {};
      var cityHwyRatio = dailyCity / dailyHwy;
      var estRange = (this.vehicle.electricRangeCity * cityHwyRatio) + (this.vehicle.electricRangeHwy * (1 / cityHwyRatio));
      this._phev.dailyCityElectricity = (estRange > dailyCity + dailyHwy) ? (dailyCity * cityHwyRatio) : dailyCity;
      this._phev.dailyHwyElectricity = (estRange > dailyCity + dailyHwy) ? (dailyHwy * (1 / cityHwyRatio)) : dailyHwy;
      this._phev.dailyCityGas = dailyCity - this._phev.dailyCityElectricity;
      this._phev.dailyHwyGas = dailyHwy - this._phev.dailyHwyElectricity;
    }
    this.updateTitle();
    this.updateCost();
    this.updateEco();
    this.updateEmissions();
    this.addAllThings();
  }

  elements = { title: {}, cost: {}, eco: {}, emissions: {} };

  updateTitle() {
    this.elements.title.year = document.createElement("span");
    this.elements.title.year.innerText = this.vehicle.year;
    this.elements.title.makeModel = document.createElement("h4");
    this.elements.title.makeModel.style.margin = 0;
    this.elements.title.makeModel.innerText = this.vehicle.make + " " + this.vehicle.model;
    this.elements.title.options = document.createElement("span");
    this.elements.title.options.innerText = this.vehicle.options;
    this.elements.title.chips = this._generateChipSet();
  }

  updateCost() {
    var costChangePercentage = this.vehicle.getAnnualCost() / currentVehicle.getAnnualCost();
    if (this.vehicle != currentVehicle) {
      this.elements.cost.annual = this._createMetric(this.vehicle.getAnnualCost().toLocaleString("en-US", { style: "currency", currency: "USD" }), "Annual Fuel Cost", (this.vehicle.getAnnualCost() > currentVehicle.getAnnualCost()) ? "Costs " + (this.vehicle.getAnnualCost() - currentVehicle.getAnnualCost()).toLocaleString("en-US", { style: "currency", currency: "USD" }) + " more" : (1 - costChangePercentage).toLocaleString("en-US", { style: "percent" }) + " Fuel Savings", (this.vehicle.getAnnualCost() > currentVehicle.getAnnualCost()) ? "red" : "green");
    } else {
      this.elements.cost.annual = this._createMetric(this.vehicle.getAnnualCost().toLocaleString("en-US", { style: "currency", currency: "USD" }), "Annual Fuel Cost");
    }
    if (this.vehicle.isPlugInHybrid) {
      var cityHwyRatio = dailyCity / (dailyCity + dailyHwy);
      this.elements.cost.permile = document.createElement("row");
      var elecPerMile = this._createMetric("$" + ((this.vehicle.cityElectricMileCost * cityHwyRatio) + (this.vehicle.highwayElectricMileCost * (1 - cityHwyRatio))).toFixed(4), "Comb.Cost Per Mile", "All-Electric", "blue")
      this.elements.cost.permile.appendChild(elecPerMile);
      var gasPerMile = this._createMetric("$" + ((this.vehicle.cityMileCost * cityHwyRatio) + (this.vehicle.highwayMileCost * (1 - cityHwyRatio))).toFixed(4), "Comb. Cost Per Mile", "As Hybrid");
      this.elements.cost.permile.appendChild(gasPerMile);
    } else {
      this.elements.cost.permile = document.createElement("row");
      var cityPerMile = this._createMetric("$" + this.vehicle.cityMileCost.toFixed(4), "Cost per mile (city)")
      this.elements.cost.permile.appendChild(cityPerMile);
      if (!this.isEbike) {
        var hwyPerMile = this._createMetric("$" + this.vehicle.highwayMileCost.toFixed(4), "Cost per mile (highway)")
        this.elements.cost.permile.appendChild(hwyPerMile);
      }
    }
    if (this.vehicle != currentVehicle && currentVehicle.getAnnualCost() > this.vehicle.getAnnualCost()) {
      this.elements.cost.payoff = this._createMetric((this.vehicle.price / (currentVehicle.getAnnualCost() - this.vehicle.getAnnualCost())).toFixed(1), "Years to Payoff");
    }
  }

  updateEco() {
    if (this.vehicle.isPlugInHybrid) {
      this.elements.eco.mpg = document.createElement("row");
      var cityHwyRatio = dailyCity / (dailyCity + dailyHwy);
      var electricMPG = this._createMetric(Math.round((this.vehicle.cityMPGE * cityHwyRatio) + (this.vehicle.highwayMPGE * (1 - cityHwyRatio))), "mpg-e Combined", "All-Electric", "blue");
      var hybridMPG = this._createMetric(Math.round((this.vehicle.cityMPG * cityHwyRatio) + (this.vehicle.highwayMPG * (1 - cityHwyRatio))), "mpg Combined", "As Hybrid");
      this.elements.eco.mpg.appendChild(electricMPG);
      this.elements.eco.mpg.appendChild(hybridMPG);
      this.elements.eco.kwh = document.createElement("row");
      var cityKWHMi = this._createMetric(this.vehicle.cityKwHMi.toFixed(2), "mi/kwH City", "All-Electric", "blue")
      this.elements.eco.kwh.appendChild(cityKWHMi);
      var hwyKWHMi = this._createMetric(this.vehicle.highwayKwHMi.toFixed(2), "mi/kwH Highway", "All-Electric", "blue")
      this.elements.eco.kwh.appendChild(hwyKWHMi);
    } else {
      var mpgUnit = (this.vehicle.fuelType == "Electricity") ? "mpg-e" : "mpg";
      this.elements.eco.mpg = document.createElement("row");
      var cityMPG = this._createMetric(Math.round(this.vehicle.cityMPG), mpgUnit + " City")
      this.elements.eco.mpg.appendChild(cityMPG);
      if (!this.isEbike) {
        var hwyMPG = this._createMetric(Math.round(this.vehicle.highwayMPG), mpgUnit + " Highway")
        this.elements.eco.mpg.appendChild(hwyMPG);
      }
      if (this.vehicle.fuelType == "Electricity") {
        this.elements.eco.kwh = document.createElement("row");
        var cityKWHMi = this._createMetric(this.vehicle.cityKwHMi.toFixed(2), "mi/kwH City")
        this.elements.eco.kwh.appendChild(cityKWHMi);
        if (!this.isEbike) {
          var hwyKWHMi = this._createMetric(this.vehicle.highwayKwHMi.toFixed(2), "mi/kwH Highway")
          this.elements.eco.kwh.appendChild(hwyKWHMi);
        }
      }
    }
  }

  updateEmissions() {
    var emissions = this.vehicle.getAnnualEmissions();
    if (this.vehicle == currentVehicle) {
      this.elements.emissions.annual = this._createMetric(Math.round(emissions.value).toLocaleString() + " lbs", "Annual " + emissions.type + " CO₂ Emissions");
    } else {
      var emissisonsDifference = currentVehicle.getAnnualEmissions().value - this.vehicle.getAnnualEmissions().value;
      this.elements.emissions.annual = this._createMetric(Math.round(emissions.value).toLocaleString() + " lbs", "Annual " + emissions.type + " CO₂ Emissions", (emissisonsDifference > 0) ? "Offsets the equivilent of " + Math.round(emissisonsDifference / 48.5) + " trees" : Math.round(emissisonsDifference * -1).toLocaleString() + " lb increase", (emissisonsDifference > 0) ? "green" : "red");
    }
  }

  _createMetric(value, label, noteText, noteColor) {
    var el = document.createElement("div");
    el.classList.add("metric");
    var valueText = document.createElement("span");
    valueText.classList.add("metric-value");
    valueText.innerText = value;
    el.appendChild(valueText);
    var labelText = document.createElement("span");
    labelText.classList.add("metric-label");
    labelText.innerText = label;
    el.appendChild(labelText);
    if (noteText) {
      var note = document.createElement("span");
      note.innerText = noteText;
      note.style.color = noteColor || "black";
      note.classList.add("metric-note");
      el.appendChild(note);
    }
    return el;
  }

  _createChip(text, icon, className) {
    var chip = document.createElement("div");
    var chipIcon = document.createElement("span");
    chipIcon.classList.value = "chip__icon material-symbols-outlined";
    chipIcon.innerText = icon;
    var chipText = document.createElement("span");
    chipText.classList.add("chip__text");
    chipText.innerText = text;
    chip.classList.add("chip");
    if (className) {
      chip.classList.add(className);
    }
    chip.appendChild(chipIcon);
    chip.appendChild(chipText);
    return chip;
  }

  _generateChipSet() {
    var chipSet = document.createElement("div");
    chipSet.classList.add("chip-set");
    if (this.isEbike) {
      switch (this.vehicle.type) {
        case "bike":
          chipSet.appendChild(this._createChip("Bike", "pedal_bike"));
          break;
        case "scooter":
          chipSet.appendChild(this._createChip("Scooter", "electric_scooter"));
          break;
      }
    } else {
      chipSet.appendChild(this._createChip("Motor Vehicle", "directions_car"));
    }
    if (this.vehicle.isPlugInHybrid) {
      chipSet.appendChild(this._createChip("Plug-In Hybrid", "ev_station", "chip--blue"));
    } else {
      switch (this.vehicle.fuelType) {
        case "Electricity":
          chipSet.appendChild(this._createChip("Electric", "bolt", "chip--yellow"));
          break;
        case "Regular Gasoline":
          chipSet.appendChild(this._createChip("Gasoline", "local_gas_station"));
          break;
        case "Midgrade Gasoline":
          chipSet.appendChild(this._createChip("Midgrade Gasoline", "local_gas_station"));
          break;
        case "Premium Gasoline":
          chipSet.appendChild(this._createChip("Premium Gasoline", "local_gas_station"));
          break;
        case "Diesel":
          chipSet.appendChild(this._createChip("Diesel", "local_gas_station"));
          break;
      }
    }
    if (this.vehicle == currentVehicle) {
      chipSet.appendChild(this._createChip("Current Vehicle", "check_circle"));
    }
    if (this.vehicle == lowestCostVehicle) {
      chipSet.appendChild(this._createChip("Fuel Saver", "savings", "chip--green"));
    }
    return chipSet;
  }

  addAllThings() {
    this.root.innerHTML = "";
    for (var thing of Object.keys(this.elements)) {
      for (var otherThing of Object.keys(this.elements[thing])) {
        this.root.appendChild(this.elements[thing][otherThing]);
      }
    }
  }
}

const CARD_ENTER = [
  { filter: "opacity(0)", transform: "translateY(20px)" },
  { filter: "opacity(1)", transform: "none" },
]

function addVehicle() {
  document.getElementById("add-fab").classList.add("fab--exited");
  var card = document.createElement("div");
  card.classList.value = "card card--appearing add-card";
  var selector = new VehicleSelector(false);
  card.appendChild(selector.root);
  document.getElementById("main-tab-container").appendChild(card);
  setTimeout(() => {
    card.classList.remove("card--appearing")
    document.getElementById("main-tab").scrollTo(document.getElementById("main-tab").scrollHeight);
  }, 250)
  selector.onSelected = (vehicle) => {
    document.getElementById("add-fab").classList.remove("fab--exited")
    card.classList.add("card--hiding");
    setTimeout(() => {
      card.remove();
      var column = new VehicleInfoColumn(vehicle);
      columns.push(column);
      column.root.classList.add("card--appearing")
      document.getElementById("main-tab-container").appendChild(column.root);
      var lowestCost = currentVehicle.getAnnualCost();
      lowestCostVehicle = currentVehicle;
      for (var column of columns) {
        if (column.vehicle.getAnnualCost() < lowestCost) {
          lowestCost = column.vehicle.getAnnualCost();
          lowestCostVehicle = column.vehicle;
        }
      }
      for (var column of columns) {
        column.updateTitle();
        column.addAllThings();
      }
    }, 250)
  }
}