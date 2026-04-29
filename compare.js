const EPA_API = "https://fueleconomy.gov/ws/rest/";

var userState = localStorage.getItem("userState");

const EMISSIONS_PER_GAL_GASOLINE = 20.86;
const EMISSIONS_PER_GAL_DIESEL = 22.46;

var garages = [];

const ENERGY_SOURCES = [
  { name: "Coal", lbsPerKwh: 2.21 },
  { name: "Methane Gas", lbsPerKwh: 1.07 },
  { name: "Petroleum", lbsPerKwh: 1.85 },
  { name: "Nuclear", lbsPerKwh: 0.03 },
  { name: "Hydroelectric", lbsPerKwh: 0.05 },
  { name: "Biomass", lbsPerKwh: 0.12 },
  { name: "Geothermal", lbsPerKwh: 0.08 },
  { name: "Solar", lbsPerKwh: 0.06 },
  { name: "Wind", lbsPerKwh: 0.03 }
]

const ENERGY_MIXES = {
  Alabama: [17.04, 39.40, 0.02, 40.70, 2.46, 0.03, 0.00, 0.35, 0.00],
  Alaska: [21.84, 55.61, 10.72, 0.00, 10.92, 0.00, 0.00, 0.10, 0.81],
  Arizona: [14.25, 44.35, 0.04, 35.45, 2.18, 0.38, 0.00, 2.71, 0.63],
  Arkansas: [32.48, 36.17, 0.09, 28.71, 2.02, 0.06, 0.00, 0.48, 0.00],
  California: [0.00, 53.28, 0.02, 15.06, 8.98, 4.39, 3.12, 11.26, 3.89],
  Colorado: [47.80, 33.85, 0.69, 0.00, 1.28, 0.47, 0.00, 2.91, 13.00],
  Connecticut: [0.00, 52.42, 0.42, 43.35, 0.49, 2.88, 0.00, 0.42, 0.02],
  Delaware: [1.01, 94.59, 0.68, 0.00, 0.00, 2.03, 0.00, 1.69, 0.00],
  "District of Columbia": [0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 100.00, 0.00],
  Florida: [6.45, 72.99, 0.67, 15.88, 0.04, 1.55, 0.00, 2.43, 0.00],
  Georgia: [16.22, 41.26, 0.05, 36.62, 0.92, 2.51, 0.00, 2.42, 0.00],
  Hawaii: [0.00, 0.00, 91.40, 0.00, 0.13, 2.02, 0.88, 2.78, 2.78],
  Idaho: [0.00, 53.42, 0.06, 0.00, 32.37, 1.58, 0.34, 3.28, 8.94],
  Illinois: [17.53, 13.13, 0.03, 63.98, 0.02, 0.24, 0.00, 0.41, 4.67],
  Indiana: [59.37, 35.29, 0.15, 0.00, 0.20, 0.32, 0.00, 0.81, 3.86],
  Iowa: [42.41, 18.87, 0.23, 0.00, 0.83, 0.39, 0.00, 0.47, 36.79],
  Kansas: [42.72, 9.71, 0.21, 25.27, 0.01, 0.19, 0.00, 0.07, 21.82],
  Kentucky: [77.88, 19.47, 0.12, 0.00, 2.26, 0.18, 0.00, 0.08, 0.00],
  Louisiana: [9.23, 66.19, 1.98, 21.77, 0.41, 0.24, 0.00, 0.17, 0.00],
  Maine: [1.91, 39.71, 1.32, 0.00, 18.68, 23.97, 0.00, 2.65, 11.76],
  Maryland: [6.99, 37.05, 0.35, 50.19, 2.02, 1.89, 0.00, 0.99, 0.51],
  Massachusetts: [0.00, 84.32, 0.83, 0.00, 3.03, 6.21, 0.00, 5.15, 0.45],
  Michigan: [23.03, 41.64, 1.56, 28.14, 0.45, 2.04, 0.00, 0.41, 2.72],
  Minnesota: [30.52, 25.06, 0.21, 28.81, 0.55, 1.85, 0.00, 1.64, 11.35],
  Mississippi: [8.05, 70.64, 0.02, 20.90, 0.00, 0.02, 0.00, 0.37, 0.00],
  Missouri: [66.71, 13.72, 0.30, 15.02, 0.42, 0.11, 0.00, 0.09, 3.62],
  Montana: [66.06, 5.63, 4.12, 0.00, 15.64, 0.05, 0.00, 0.42, 8.08],
  Nebraska: [57.93, 4.73, 0.19, 22.82, 1.23, 0.28, 0.00, 0.09, 12.73],
  Nevada: [9.42, 70.39, 0.04, 0.00, 1.70, 0.26, 5.37, 12.44, 0.38],
  "New Hampshire": [1.19, 20.94, 0.40, 65.66, 3.56, 7.31, 0.00, 0.03, 0.92],
  "New Jersey": [0.00, 45.48, 0.05, 52.70, 0.01, 0.89, 0.00, 0.85, 0.02],
  "New Mexico": [28.64, 47.57, 0.35, 0.00, 0.16, 0.04, 0.04, 3.45, 19.75],
  "New York": [0.00, 53.45, 0.41, 31.58, 10.62, 1.31, 0.00, 0.83, 1.80],
  "North Carolina": [13.84, 38.63, 0.09, 41.38, 1.35, 0.92, 0.00, 3.62, 0.17],
  "North Dakota": [74.57, 8.79, 0.17, 0.00, 2.09, 0.00, 0.00, 0.00, 14.37],
  Ohio: [28.95, 52.73, 1.25, 15.45, 0.16, 0.19, 0.00, 0.43, 0.85],
  Oklahoma: [10.78, 65.69, 0.04, 0.00, 0.91, 0.04, 0.00, 0.05, 22.50],
  Oregon: [0.00, 56.68, 0.00, 0.00, 29.27, 1.79, 0.20, 2.12, 9.94],
  Pennsylvania: [7.75, 50.13, 0.04, 40.13, 0.48, 0.84, 0.00, 0.06, 0.57],
  "Rhode Island": [0.00, 93.97, 0.26, 0.00, 0.06, 3.11, 0.00, 1.81, 0.78],
  "South Carolina": [16.69, 19.68, 0.10, 60.51, 0.78, 1.26, 0.00, 0.98, 0.00],
  "South Dakota": [21.40, 22.47, 0.36, 0.00, 17.48, 0.00, 0.00, 0.24, 38.05],
  Tennessee: [24.53, 14.77, 0.20, 56.08, 3.88, 0.07, 0.00, 0.47, 0.01],
  Texas: [21.10, 54.09, 0.07, 11.20, 0.07, 0.17, 0.00, 2.53, 10.77],
  Utah: [59.81, 32.64, 0.11, 0.00, 0.89, 0.36, 0.57, 4.79, 0.82],
  Vermont: [0.00, 0.38, 0.38, 0.00, 40.46, 44.27, 0.00, 5.34, 9.16],
  Virginia: [2.01, 49.86, 0.17, 41.20, 0.62, 3.65, 0.00, 2.46, 0.03],
  Washington: [9.13, 27.97, 0.04, 16.75, 39.81, 1.18, 0.00, 0.23, 4.90],
  "West Virginia": [91.01, 6.54, 0.33, 0.00, 0.72, 0.01, 0.00, 0.00, 1.39],
  Wisconsin: [39.69, 35.44, 0.32, 18.85, 1.15, 2.66, 0.00, 0.80, 1.08],
  Wyoming: [87.57, 3.84, 0.10, 0.00, 0.79, 0.00, 0.00, 0.15, 7.55]
};

class Garage {
  constructor(vehicles, proportions, milesDriven) {
    this.vehicles = vehicles;
    this.proportions = proportions;
    this.milesDriven = milesDriven;
    this.current = false;
  }

  get totalPurchaseCost() {
    return this.vehicles.reduce((acc, v) => acc + (v.purchasePrice || 0), 0);
  }

  getYearlyEmissions() {
    const mix = ENERGY_MIXES[userState];
    if (!mix) return 0;

    const gridIntensity = ENERGY_SOURCES.reduce((acc, source, i) => {
      return acc + (source.lbsPerKwh * (mix[i] / 100));
    }, 0);

    let dailyEmissions = 0;

    this.vehicles.forEach((vehicle, i) => {
      const miles = this.milesDriven * this.proportions[i];
      if (miles <= 0) return;

      const fuelUsage = vehicle.getDailyFuelUsage(miles);

      if (fuelUsage.electricity) {
        dailyEmissions += fuelUsage.electricity * gridIntensity;
      }
      if (fuelUsage.gasoline) {
        dailyEmissions += fuelUsage.gasoline * EMISSIONS_PER_GAL_GASOLINE;
      }
      if (fuelUsage.diesel) {
        dailyEmissions += fuelUsage.diesel * EMISSIONS_PER_GAL_DIESEL;
      }
    });

    return dailyEmissions * 365.25;
  }

  async getYearlyCost() {
    var fuelPrices = await EPA.getFuelPrices();
    let dailyCost = 0;

    this.vehicles.forEach((vehicle, i) => {
      const miles = this.milesDriven * this.proportions[i];
      if (miles <= 0) return;

      const fuelUsage = vehicle.getDailyFuelUsage(miles);

      if (fuelUsage.electricity) {
        dailyCost += fuelUsage.electricity * fuelPrices.electric;
      }
      if (fuelUsage.gasoline) {
        dailyCost += fuelUsage.gasoline * fuelPrices.regular;
      }
      if (fuelUsage.diesel) {
        dailyCost += fuelUsage.diesel * fuelPrices.diesel;
      }
    });
    return dailyCost * 365.25;
  }

  getSocietalCosts() {
    let dailyCost = 0;

    this.vehicles.forEach((vehicle, i) => {
      const miles = this.milesDriven * this.proportions[i];
      if (miles <= 0) return;
      if (vehicle instanceof MotorVehicle) {
        dailyCost += miles * 0.08;
      } else {
        dailyCost -= miles * 0.13;
      }
    });
    return dailyCost * 365.25;
  }
  async getTimeToPayoff(currentGarage) {
    var newCost = await this.getYearlyCost();
    var currentCost = await currentGarage.getYearlyCost();
    return this.totalPurchaseCost / (currentCost - newCost);
  }
}

class Vehicle {
  getDailyFuelUsage(miles) {
    return {};
  }
  getFullModel() {
    return (this.year ? this.year + " " : "") + this.make + " " + this.model
  }
  getMetrics() {
    return [];
  }
}

class ElectricBike extends Vehicle {
  constructor(data) {
    super();
    this._raw = data;
    this.make = data.make;
    this.model = data.model;
    this.fuelType = "Electricity";
    this.cityKwHMi = data.range / data.batteryCapacity;
    this.cityMPG = 33.7 * this.cityKwHMi - 0.169;
    this.options = data.options || data.text || "Standard";
    this.type = data.type;
    this.purchasePrice = 0;
  }

  getDailyFuelUsage(miles) {
    return { electricity: miles * (1 / this.cityKwHMi) };
  }

  getMetrics() {
    return [
      {
        metrics: [
          { value: this.cityKwHMi.toFixed(2), label: "mi/kWh" },
          { value: Math.round(this.cityMPG), label: "MPGe" }
        ]
      }
    ];
  }

  static allBikes;

  static async getEbikes() {
    if (!ElectricBike.allBikes) {
      var request = new Request("ebikes.json");
      var response = await fetch(request);
      if (!response.ok) {
        snackbar.labelText = "An error occured getting ebike data.";
        snackbar.open();
        throw new Error();
      } else {
        ElectricBike.allBikes = await response.json();
      }
    }
    return ElectricBike.allBikes;
  }

  isElectric() {
    return true;
  }
}

class MotorVehicle extends Vehicle {
  constructor(epaResponse) {
    super();
    this._raw = epaResponse;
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
    this.purchasePrice = 0;
    if (this.isPlugInHybrid) {
      this.cityMPGE = parseInt(epaResponse.cityA08);
      this.highwayMPGE = parseInt(epaResponse.highwayA08);
      this.electricRange = parseInt(epaResponse.rangeA);
    }
  }

  getDailyFuelUsage(miles) {
    var fuelUsage = {};
    if (this.isPlugInHybrid) {
      const rangeUsed = Math.min(this.electricRange, miles);
      const kwhPerMile = (0.55 / this.cityKwHMi) + (0.45 / this.highwayKwHMi);
      fuelUsage.electricity = rangeUsed * kwhPerMile;
      miles -= rangeUsed;
    }
    if (this.fuelType === "Electricity") {
      const kwhPerMile = (0.55 / this.cityKwHMi) + (0.45 / this.highwayKwHMi);
      fuelUsage.electricity = miles * kwhPerMile;
    } else {
      const galPerMile = (0.55 / this.cityMPG) + (0.45 / this.highwayMPG);
      if (this.fuelType === "Diesel") {
        fuelUsage.diesel = miles * galPerMile;
      } else {
        fuelUsage.gasoline = miles * galPerMile;
      }
    }
    return fuelUsage;
  }

  getMetrics() {
    const groups = [];
    if (this.isElectric()) {
      groups.push({
        metrics: [
          { value: this.cityMPG, label: "City MPGe" },
          { value: this.cityKwHMi.toFixed(2), label: "mi/kWh" }
        ]
      });
      groups.push({
        metrics: [
          { value: this.highwayMPG, label: "Hwy MPGe" },
          { value: this.highwayKwHMi.toFixed(2), label: "mi/kWh" }
        ]
      });
    } else if (this.isPlugInHybrid) {
      groups.push({
        metrics: [
          { value: this.cityMPGE, label: "City MPGe" },
          { value: this.cityKwHMi.toFixed(2), label: "mi/kWh" }
        ]
      });
      groups.push({
        metrics: [
          { value: this.highwayMPGE, label: "Hwy MPGe" },
          { value: this.highwayKwHMi.toFixed(2), label: "mi/kWh" }
        ]
      });
      groups.push({
        metrics: [
          { value: this.cityMPG, label: "City MPG" },
          { value: this.highwayMPG, label: "Hwy MPG" }
        ]
      });
    } else {
      groups.push({
        metrics: [
          { value: this.cityMPG, label: "City MPG" }
        ]
      });
      groups.push({
        metrics: [
          { value: this.highwayMPG, label: "Hwy MPG" }
        ]
      });
    }
    return groups;
  }

  isElectric() {
    return this.fuelType === "Electricity" && !this.isPlugInHybrid;
  }
}

class Bicycle extends Vehicle {
  constructor() {
    super();
    this.options = "Standard";
    this.purchasePrice = 0;
  }

  getDailyFuelUsage(miles) {
    return {};
  }

  getFullModel() {
    return "Bicycle";
  }

  getAnnualCost() {
    return 0;
  }
}

class EPA {
  static async getVehicle(id) {
    const response = await EPA.call("vehicle/" + id);
    return new MotorVehicle(response)
  }

  static async call(resource, params) {
    var components = [];
    if (params) {
      for (var param in params) {
        components.push(
          encodeURIComponent(param) + "=" +
          encodeURIComponent(params[param])
        );
      }
    }
    var request = new Request(EPA_API + resource + "?" + components.join("&"));
    var response = await fetch(request);
    if (!response.ok) {
      if (response.status = 500) {
        snackbar.labelText = "The EPA is being mean and rate-limiting you.";
        snackbar.open();
        throw new Error();
      }
      snackbar.labelText = "The EPA is being mean and an error occured.";
      snackbar.open();
      throw new Error();
    } else {
      return EPA.parseXML(await response.text());
    }
  }

  static async getFuelPrices() {
    if (!this.fuelPrices) {
      if (!this.fuelPricesCalled) {
        this.fuelPricesCalled = EPA.call("fuelprices");
        this.fuelPrices = await this.fuelPricesCalled;
      } else {
        await this.fuelPricesCalled;
      }
    }
    return this.fuelPrices;
  }

  // EPA menu ids: year, make, model, options
  // Pass the previous selections
  // Return an array of objects containing "text" and "value"
  static async getMenuOptions(menuId, selections) {
    return (await EPA.call("vehicle/menu/" + menuId, selections)).menuItem;
  }

  static parseXML(xmlString) {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlString, "text/xml");
    return EPA._xmlToObj(xmlDoc.documentElement);
  }

  static _xmlToObj(node) {
    if (!node) return null;
    if (node.children.length === 0) {
      return node.textContent;
    }
    const obj = {};
    for (const child of node.children) {
      const value = EPA._xmlToObj(child);
      if (obj[child.nodeName]) {
        if (!Array.isArray(obj[child.nodeName])) {
          obj[child.nodeName] = [obj[child.nodeName]];
        }
        obj[child.nodeName].push(value);
      } else {
        obj[child.nodeName] = value;
      }
    }
    return obj;
  }
}

class VehicleSelector {
  constructor(parent, group, existingVehicle = null) {
    parent.appendChild(
      document.importNode(document.getElementById("vehicle-selection-card").content, true)
    );
    this.el = parent.lastElementChild;
    this.el.selector = this;
    this.active = false;
    this.detailsEl = this.el.querySelector(".vehicle-selection-details");
    this.actionsEl = this.el.querySelector(".vehicle-selection-actions");
    this.planMode = group.planMode;

    new mdc.ripple.MDCRipple(this.el.querySelector(".mdc-ripple-surface"));
    this.el.querySelector(".vehicle-card__inactive-content").onclick = () => {
      this.activate();
    }

    this.chipSet = new mdc.chips.MDCChipSet(this.el.querySelector(".mdc-chip-set"));
    this.chipSet.listen("MDCChip:selection", (e) => {
      this._handleTypeSelection(e.detail.chipId);
    });

    this.el.querySelector(".confirm-button").onclick = () => {
      this.handleConfirmation();
    }
    this.group = group;

    if (existingVehicle) {
      this.vehicle = existingVehicle;
      this.prepareInformation();
      this.el.classList.remove("vehicle-card--inactive");
      this.el.querySelector(".vehicle-card__inactive-content").hidden = true;
      this.el.querySelector(".vehicle-card__confirmed-content").hidden = false;
      this.active = true;

      if (this.planMode) {
        this._addSellButton();
      }
    }
  }

  _addSellButton() {
    const info = this.el.querySelector(".vehicle-information");
    const sellBtn = document.createElement("button");
    sellBtn.className = "mdc-button mdc-button--outlined sell-button";
    sellBtn.style.marginTop = "10px";
    sellBtn.innerHTML = `
      <span class="mdc-button__ripple"></span>
      <i class="material-icons mdc-button__icon" aria-hidden="true">delete</i>
      <span class="mdc-button__label">Remove From Garage</span>
    `;
    sellBtn.onclick = () => {
      this.group.removeSelector(this);
    };
    info.appendChild(sellBtn);
    new mdc.ripple.MDCRipple(sellBtn);
  }

  async activate() {
    await this._flipTo(this.el.querySelector(".vehicle-card__active-content"));
    this.active = true;
    this.el.classList.remove("vehicle-card--inactive");
  }

  static _flipAnimation = [
    { transform: "rotateX(0deg)" },
    { transform: "rotateX(90deg) scale(1.1)" },
  ]

  async _flipTo(child) {
    await animateEl(this.el, VehicleSelector._flipAnimation, {
      easing: "ease-in",
      duration: 200
    })
    this.el.querySelectorAll(".vehicle-card__content").forEach(element => {
      element.hidden = true;
    });
    child.hidden = false;
    animateEl(this.el, VehicleSelector._flipAnimation.toReversed(), {
      easing: "ease-out",
      duration: 200,
    })
  }

  _handleTypeSelection(chipId) {
    this._clearDetails();
    if (chipId === "car-chip") {
      this._setupMotorVehicleSelection();
    } else if (chipId === "bike-chip") {
      this._setupBikeSelection();
    } else if (chipId === "ebike-chip") {
      this._setupEBikeSelection();
    }
  }

  _clearDetails() {
    this.detailsEl.innerHTML = "";
    this.actionsEl.style.display = "none";
  }

  async _setupEBikeSelection() {
    const brands = await ElectricBike.getEbikes();
    const brandOptions = brands.map((b, index) => ({
      text: b.brand || b.text,
      value: index
    }));

    this._createSelect("Brand", brandOptions, (brandIndex) => {
      this._removeFollowingSelects("Brand");
      const brand = brands[brandIndex];
      const modelOptions = brand.models.map((m, index) => ({
        text: m.model,
        value: index
      }));

      this._createSelect("Model", modelOptions, (modelIndex) => {
        this._removeFollowingSelects("Model");
        const modelData = brand.models[modelIndex];
        this.selection = {
          type: "ebike",
          data: modelData
        };
        this._showActions();

        if (this.planMode && modelData.price) {
          const priceInput = this.el.querySelector(".purchase-price-field input");
          if (priceInput) {
            priceInput.value = modelData.price;
            // Trigger layout if it's an MDC component
            const tf = mdc.textField.MDCTextField.attachTo(this.el.querySelector(".purchase-price-field"));
            tf.layout();
          }
        }
      });
    });
  }

  async _setupMotorVehicleSelection() {
    const years = await EPA.getMenuOptions("year");
    this._createSelect("Year", years, async (year) => {
      this._removeFollowingSelects("Year");
      const makes = await EPA.getMenuOptions("make", { year });
      this._createSelect("Make", makes, async (make) => {
        this._removeFollowingSelects("Make");
        const models = await EPA.getMenuOptions("model", { year, make });
        this._createSelect("Model", models, async (model) => {
          this._removeFollowingSelects("Model");
          const options = await EPA.getMenuOptions("options", { year, make, model });
          this._createSelect("Options", options, (option) => {
            this.selection = { type: "car", id: option }
            this._showActions();
          });
        });
      });
    });
  }

  _setupBikeSelection() {
    this.selection = { type: "bike" };
    this._showActions();
  }

  _showActions() {
    this.actionsEl.style.display = "flex";
    if (this.planMode) {
      if (!this.el.querySelector(".purchase-price-field")) {
        const fieldMarkup = `
          <label class="mdc-text-field mdc-text-field--outlined purchase-price-field" style="margin-bottom: 10px; width: 100%;">
            <span class="mdc-notched-outline">
              <span class="mdc-notched-outline__leading"></span>
              <span class="mdc-notched-outline__notch">
                <span class="mdc-floating-label">Purchase Price</span>
              </span>
              <span class="mdc-notched-outline__trailing"></span>
            </span>
            <input type="number" class="mdc-text-field__input">
          </label>
        `;
        const wrapper = document.createElement("div");
        wrapper.innerHTML = fieldMarkup.trim();
        this.actionsEl.insertBefore(wrapper.firstChild, this.actionsEl.firstChild);
        new mdc.textField.MDCTextField(this.actionsEl.querySelector(".purchase-price-field"));
      }
    }
  }

  _createSelect(label, options, onChange) {
    const selectId = `select-${label.toLowerCase()}-${Math.random().toString(36).substr(2, 9)}`;
    const selectMarkup = `
      <div class="mdc-select mdc-select--outlined" id="${selectId}">
        <div class="mdc-select__anchor" role="button" aria-haspopup="listbox" aria-expanded="false">
          <span class="mdc-notched-outline">
            <span class="mdc-notched-outline__leading"></span>
            <span class="mdc-notched-outline__notch">
              <span class="mdc-floating-label">${label}</span>
            </span>
            <span class="mdc-notched-outline__trailing"></span>
          </span>
          <span class="mdc-select__selected-text-container">
            <span class="mdc-select__selected-text"></span>
          </span>
          <span class="mdc-select__dropdown-icon">
            <svg class="mdc-select__dropdown-icon-graphic" viewBox="7 10 10 5" focusable="false">
              <polygon class="mdc-select__dropdown-icon-inactive" stroke="none" fill-rule="evenodd" points="7 10 12 15 17 10"></polygon>
              <polygon class="mdc-select__dropdown-icon-active" stroke="none" fill-rule="evenodd" points="7 15 12 10 17 15"></polygon>
            </svg>
          </span>
        </div>
        <div class="mdc-select__menu mdc-menu mdc-menu-surface mdc-menu-surface--fullwidth">
          <ul class="mdc-deprecated-list" role="listbox">
            <li class="mdc-deprecated-list-item mdc-deprecated-list-item--selected" aria-selected="true" data-value="" role="option">
              <span class="mdc-deprecated-list-item__ripple"></span>
              <span class="mdc-deprecated-list-item__text"></span>
            </li>
            ${(Array.isArray(options) ? options : [options]).map(opt => `
              <li class="mdc-deprecated-list-item" data-value="${opt.value}" role="option">
                <span class="mdc-deprecated-list-item__ripple"></span>
                <span class="mdc-deprecated-list-item__text">${opt.text}</span>
              </li>
            `).join("")}
          </ul>
        </div>
      </div>
    `;

    const wrapper = document.createElement("div");
    wrapper.innerHTML = selectMarkup.trim();
    const selectEl = wrapper.firstChild;
    selectEl.dataset.label = label;
    this.detailsEl.appendChild(selectEl);
    const select = new mdc.select.MDCSelect(selectEl);
    if (!Array.isArray(options)) {
      select.setSelectedIndex(1);
      onChange(select.value)
    }
    select.listen("MDCSelect:change", () => {
      if (select.value) {
        onChange(select.value);
      }
    });
  }

  _removeFollowingSelects(label) {
    let found = false;
    const selects = Array.from(this.detailsEl.querySelectorAll(".mdc-select"));
    for (const select of selects) {
      if (found) {
        select.remove();
      }
      if (select.dataset.label === label) {
        found = true;
      }
    }
    this.actionsEl.style.display = "none";
  }

  prepareInformation() {
    if (this.vehicle instanceof MotorVehicle) {
      var badgeImage = document.createElement("img");
      badgeImage.src = "https://carimagesapi.com/brand-logo?width=400&make=" + this.vehicle.make;
      this.el.querySelector(".make-graphic").innerHTML = "";
      this.el.querySelector(".make-graphic").appendChild(badgeImage);
    } else {
      this.el.querySelector(".make-graphic").innerHTML = '<span class="material-icons">' + (this.vehicle instanceof Bicycle ? "pedal" : "electric") + '_bike</span>';
    }

    const metricGroups = this.vehicle.getMetrics();
    let metricsHtml = "";

    for (const group of metricGroups) {
      metricsHtml += `<div class="vehicle-information__metric-group">`;
      group.metrics.forEach((metric, index) => {
        metricsHtml += `
          <div class="vehicle-information__metric">
            <span class="vehicle-information__metric-value">${metric.value}</span>
            <span class="vehicle-information__metric-label">${metric.label}</span>
          </div>
        `;
        if (index < group.metrics.length - 1) {
          metricsHtml += `<div style="width: 1px; background: #ccc; height: 25px; align-self: center;"></div>`;
        }
      });
      metricsHtml += `</div>`;
    }
    const infoMarkup = `
      <h3 class="vehicle-information__makemodel">${this.vehicle.getFullModel()}</h3>
      <small>${this.vehicle.options}</small>
      <div class="vehicle-information__metrics">${metricsHtml}</div>
    `
    this.el.querySelector(".vehicle-information").innerHTML = infoMarkup.trim();
    if (this.vehicle instanceof MotorVehicle) {
      return new Promise((resolve) => {
        badgeImage.onload = resolve;
        badgeImage.onerror = () => {
          this.el.querySelector(".make-graphic").innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960"><path d="M424-320q0-81 14.5-116.5T500-514q41-36 62.5-62.5T584-637q0-41-27.5-68T480-732q-51 0-77.5 31T365-638l-103-44q21-64 77-111t141-47q105 0 161.5 58.5T698-641q0 50-21.5 85.5T609-475q-49 47-59.5 71.5T539-320zm56 240q-33 0-56.5-23.5T400-160t23.5-56.5T480-240t56.5 23.5T560-160t-23.5 56.5T480-80"/></svg>'
          resolve();
        };
      })
    }
  }

  async handleConfirmation() {
    let price = 0;
    if (this.planMode) {
      const priceInput = this.el.querySelector(".purchase-price-field input");
      if (priceInput) price = parseFloat(priceInput.value) || 0;
    }

    switch (this.selection.type) {
      case "car":
        this.vehicle = new MotorVehicle(await EPA.call("vehicle/" + this.selection.id));
        break;
      case "bike":
        this.vehicle = new Bicycle();
        break;
      case "ebike":
        this.vehicle = new ElectricBike(this.selection.data);
        break;
    }
    this.vehicle.purchasePrice = price;
    await this.prepareInformation();
    await this._flipTo(this.el.querySelector(".vehicle-card__confirmed-content"));

    if (this.planMode) {
      this._addSellButton();
    }
    this.group.addSelector();
    this.group.onSelectionChange();
  }
}

class SelectorGroup {
  constructor(root, planMode = false, existingGarage = null) {
    this.root = root;
    this.selectors = [];
    this.planMode = planMode;
    this.onSelectionChange = () => { };

    if (existingGarage) {
      existingGarage.vehicles.forEach(v => {
        this.selectors.push(new VehicleSelector(this.root, this, v));
      });
      this.addSelector();
    } else {
      this.addSelector();
    }
  }
  addSelector() {
    const selector = new VehicleSelector(this.root, this);
    this.selectors.push(selector);
    this.onSelectionChange();
  }
  removeSelector(selector) {
    this.selectors = this.selectors.filter(s => s !== selector);
    selector.el.remove();
    this.onSelectionChange();
  }
  get confirmedVehicles() {
    return this.selectors.filter(s => s.vehicle).map(s => s.vehicle);
  }
}

class ComparisonCard {
  constructor(garage, isCurrent = false) {
    this.garage = garage;
    this.isCurrent = isCurrent;
    this.el = document.createElement("div");
    this.el.className = "mdc-card garage-card";
    this.render();
  }

  static _calcDifference(current, plan) {
    return Math.abs(1 - (plan / current));
  }

  remove() {
    garages = garages.filter(g => g !== this.garage);
    saveGarages();
    this.el.remove();
  }

  static getBadge(v) {
    if (v instanceof ElectricBike) {
      return '<div class="garage-card__vehicle-badge garage-card__vehicle-badge--bike">electric_bike</div>';
    }
    if (v instanceof Bicycle) {
      return '<div class="garage-card__vehicle-badge garage-card__vehicle-badge--bike">pedal_bike</div>';
    }
    if (v.isElectric()) {
      return '<div class="garage-card__vehicle-badge garage-card__vehicle-badge--electric">electric_bolt</div>';
    }
    if (v instanceof MotorVehicle && v.isPlugInHybrid) {
      return '<div class="garage-card__vehicle-badge garage-card__vehicle-badge--phev">ev_station</div>';
    }
    return "";
  }

  async render() {
    const emissions = this.garage.getYearlyEmissions();
    const cost = await this.garage.getYearlyCost();
    const societal = this.garage.getSocietalCosts();
    const currencyFormat = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

    // Find current garage for comparison
    const currentGarage = garages.find(g => g.current);
    let emDiffHtml = "";
    let costDiffHtml = "";

    if (!this.isCurrent && currentGarage) {
      const currentEmissions = currentGarage.getYearlyEmissions();
      const currentCost = await currentGarage.getYearlyCost();
      const emDiff = ComparisonCard._calcDifference(currentEmissions, emissions);
      const costDiff = ComparisonCard._calcDifference(currentCost, cost);

      emDiffHtml = `<span class="comparison-badge ${currentEmissions > emissions ? 'better' : 'worse'}">${currentEmissions > emissions ? '↓' : '↑'} ${emDiff.toLocaleString(undefined, { style: 'percent' })
        }</span>`;
      costDiffHtml = `<span class="comparison-badge ${currentCost > cost ? 'better' : 'worse'}">${currentCost > cost ? '↓' : '↑'} ${costDiff.toLocaleString(undefined, { style: 'percent' })
        }</span>`;
    }

    this.el.innerHTML = `
      <div class="garage-card__header">
        <h2 class="garage-card__title">${this.isCurrent ? 'Current Garage' : 'New Plan'}</h2>
        <div>
          <button class="mdc-icon-button material-icons" ${this.isCurrent ? 'hidden' : ''}>
            <div class="mdc-icon-button__ripple"></div>
            delete
          </button>
        </div>
      </div>
      <div class="garage-card__section">
        <span class="label">Vehicles</span>
          <div class="garage-card__vehicles">
            ${this.garage.vehicles.map((v, i) => `
              <div class="garage-card__vehicle">
                <div class="garage-card__vehicle-text">
                  <strong>${v.getFullModel()}</strong>
                  <small>${(this.garage.proportions[i] * this.garage.milesDriven).toFixed(1)} mi/day</small>
                </div>
                ${ComparisonCard.getBadge(v)}
              </div>
            `).join("")}
          </div>
        </div>
      </div>
      <div class="garage-card__metric garage-card__section">
        <span class="label">Annual Fuel Cost</span>
        <span class="value">${currencyFormat.format(cost)} ${costDiffHtml}</span>
      </div>
      <div class="garage-card__metric garage-card__section">
        <span class="label">Annual Emissions</span>
        <span class="value">${Math.round(emissions).toLocaleString()} lb. CO2e ${emDiffHtml}</span>
      </div>
      <div class="garage-card__metric garage-card__section">
        <span class="label">Annual Societal Cost</span>
        <span class="value">${currencyFormat.format(societal)}</span>
      </div>
      <div class="garage-card__metric garage-card__section">
        <span class="label">Upfront Cost</span>
        <span class="value">${this.garage.current ? "--" : currencyFormat.format(this.garage.totalPurchaseCost)}</span>
        <span class="label">Time to Payback</span>
        <span class="value">${(this.isCurrent || (await currentGarage.getYearlyCost() <= cost)) ? "--" : (await this.garage.getTimeToPayoff(currentGarage)).toFixed(1) + " years"}</span>
      </div>
    `;
    var closeButton = this.el.querySelector(".mdc-icon-button");
    (new mdc.ripple.MDCRipple(closeButton)).unbounded = true;
    closeButton.onclick = () => this.remove();
  }
}

class ComparisonChart {
  constructor(root) {
    this.root = root;
    this.container = root.querySelector(".comparison-chart");
    this.hintCard = root.querySelector(".garage-hint-card");
    this.cards = [];
    new mdc.ripple.MDCRipple(document.getElementById("hint-ripple"));
    this.refresh();
  }

  refresh() {
    // Clear existing cards (except hint)
    this.container.querySelectorAll(".garage-card").forEach(el => el.remove());
    this.cards = [];

    garages.forEach(garage => {
      const card = new ComparisonCard(garage, garage.current);
      this.cards.push(card);
      this.container.insertBefore(card.el, this.hintCard);
    });
  }

  addGarage(garage) {
    garages.push(garage);
    saveGarages();
    this.refresh();
  }
}

class EnergyMixChart {
  constructor(donutContainer, legendContainer) {
    this.donutContainer = donutContainer;
    this.legendContainer = legendContainer;
    this.colors = ["#19647E", "#28AFB0", "#F4D35E", "#EE964B", "#F95738", "#8A4F7D", "#5FA052", "#E08E79", "#777"];
  }

  render(stateCode) {
    const mix = ENERGY_MIXES[stateCode];
    if (!mix) return;

    // Filter out zero sources
    const activeSources = mix.map((percent, i) => ({
      name: ENERGY_SOURCES[i].name,
      percent: percent,
      color: this.colors[i % this.colors.length]
    })).filter(s => s.percent > 0).sort((a, b) => b.percent - a.percent);

    this.renderDonut(activeSources);
    this.renderLegend(activeSources);
  }

  renderDonut(sources) {
    const size = 200;
    const center = size / 2;
    const radius = size * 0.4;
    const strokeWidth = size * 0.15;

    let cumulativePercent = 0;
    let paths = "";

    sources.forEach(source => {
      const startAngle = cumulativePercent * 2 * Math.PI - Math.PI / 2;
      cumulativePercent += source.percent / 100;
      const endAngle = cumulativePercent * 2 * Math.PI - Math.PI / 2;

      const x1 = center + radius * Math.cos(startAngle);
      const y1 = center + radius * Math.sin(startAngle);
      const x2 = center + radius * Math.cos(endAngle);
      const y2 = center + radius * Math.sin(endAngle);

      const largeArc = source.percent > 50 ? 1 : 0;
      paths += `<path d="M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}" 
                      fill="none" stroke="${source.color}" stroke-width="${strokeWidth}" />`;
    });

    this.donutContainer.innerHTML = `<svg viewBox="0 0 ${size} ${size}">${paths}</svg>`;
    animateEl(this.donutContainer, [
      { opacity: 0, transform: "scale(0.8) rotate(20deg)" },
      { opacity: 1, transform: "scale(1)" }
    ],
      { duration: 500, easing: "ease" })
  }

  renderLegend(sources) {
    this.legendContainer.innerHTML = sources.map(source => `
      <div style="display: flex; align-items: center; gap: 8px; font-size: 0.8em;">
        <div style="width: 12px; height: 12px; border-radius: 50%; background-color: ${source.color};"></div>
        <span style="font-weight: bold; color: #333;">${Math.round(source.percent)}%</span>
        <span style="color: #666;">${source.name}</span>
      </div>
    `).join("");
  }
}

class SetupFlow {
  constructor(root) {
    this.root = root;
    this.views = Array.from(root.querySelectorAll(".view"));
    this.currentStep = 0;

    restoreGarages();

    // Initialize ComparisonChart early
    const comparisonRoot = document.getElementById("comparison-tab");
    this.comparisonChart = new ComparisonChart(comparisonRoot);

    if (garages.some(g => g.current)) {
      this.root.style.display = "none";
      comparisonRoot.hidden = false;
      comparisonRoot.style.display = "flex";
    }

    // Initialize State Selection
    this.userStateSelected = false;
    this._setupStateSelection();

    // Initialize SelectorGroup for the third view
    const selectorRoot = this.root.querySelector("#setup-plan-selector");
    this.selectorGroup = new SelectorGroup(selectorRoot);
    this.selectorGroup.onSelectionChange = () => {
      this.updateVisibility();
      this.refreshDistanceInput();
      this.updateGarage();
    };

    this.distanceInput = null;
    this.updateVisibility();
  }

  _setupStateSelection() {
    const container = this.root.querySelector("#state-select-container");
    const stateOptions = Object.keys(ENERGY_MIXES).sort().map(code => ({
      text: code,
      value: code
    }));

    const selectId = "state-select-" + Math.random().toString(36).substr(2, 9);
    const selectMarkup = `
      <div class="mdc-select mdc-select--outlined" id="${selectId}">
        <div class="mdc-select__anchor" role="button" aria-haspopup="listbox" aria-expanded="false">
          <span class="mdc-notched-outline">
            <span class="mdc-notched-outline__leading"></span>
            <span class="mdc-notched-outline__notch">
              <span class="mdc-floating-label">Select State</span>
            </span>
            <span class="mdc-notched-outline__trailing"></span>
          </span>
          <span class="mdc-select__selected-text-container">
            <span class="mdc-select__selected-text"></span>
          </span>
          <span class="mdc-select__dropdown-icon">
            <svg class="mdc-select__dropdown-icon-graphic" viewBox="7 10 10 5" focusable="false">
              <polygon class="mdc-select__dropdown-icon-inactive" stroke="none" fill-rule="evenodd" points="7 10 12 15 17 10"></polygon>
              <polygon class="mdc-select__dropdown-icon-active" stroke="none" fill-rule="evenodd" points="7 15 12 10 17 15"></polygon>
            </svg>
          </span>
        </div>
        <div class="mdc-select__menu mdc-menu mdc-menu-surface mdc-menu-surface--fullwidth">
          <ul class="mdc-deprecated-list" role="listbox">
            <li class="mdc-deprecated-list-item mdc-deprecated-list-item--selected" aria-selected="true" data-value="" role="option">
              <span class="mdc-deprecated-list-item__ripple"></span>
              <span class="mdc-deprecated-list-item__text"></span>
            </li>
            ${stateOptions.map(opt => `
              <li class="mdc-deprecated-list-item" data-value="${opt.value}" role="option">
                <span class="mdc-deprecated-list-item__ripple"></span>
                <span class="mdc-deprecated-list-item__text">${opt.text}</span>
              </li>
            `).join("")}
          </ul>
        </div>
      </div>
    `;

    container.innerHTML = selectMarkup;
    const select = new mdc.select.MDCSelect(container.firstElementChild);
    const chart = new EnergyMixChart(
      this.root.querySelector("#energy-mix-donut"),
      this.root.querySelector("#energy-mix-legend")
    );

    select.listen("MDCSelect:change", () => {
      if (select.value) {
        userState = select.value;
        this.userStateSelected = true;
        chart.render(userState);
        localStorage.setItem("userState", userState)
        this.root.querySelector("#state-scroll-hint").style.visibility = "visible";
        this.updateVisibility();
        this.updateGarage(); // Update calculations if we have them
      }
    });
  }

  refreshDistanceInput() {
    const vehicles = this.selectorGroup.confirmedVehicles;
    if (vehicles.length > 0) {
      const container = this.root.querySelector("#distance-input-container");
      if (!this.distanceInput) {
        this.distanceInput = new DistanceInput(container, vehicles);
        this.distanceInput.onCompleteChange = () => {
          this.updateVisibility();
          this.updateGarage();
        };
      } else {
        this.distanceInput.updateVehicles(vehicles);
      }
    }
  }

  updateGarage() {
    const vehicles = this.selectorGroup.confirmedVehicles;
    if (vehicles.length > 0 && this.distanceInput && this.distanceInput.isComplete) {
      this.garage = new Garage(
        vehicles,
        this.distanceInput.proportions,
        this.distanceInput.totalMiles
      );
      this.updateConfirmationView();
    }
  }

  async updateConfirmationView() {
    if (!this.garage) return;

    const emissions = this.garage.getYearlyEmissions();
    const cost = await this.garage.getYearlyCost();
    const societal = this.garage.getSocietalCosts();

    const view = this.root.querySelector("#setup-confirmation-view");
    const cards = view.querySelectorAll(".metric-card");
    const currencyFormat = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

    // Cost Card
    cards[0].querySelector(".metric-card__metric").textContent = currencyFormat.format(cost);
    const costDiff = cost - 2645; // Placeholder average
    cards[0].querySelector(".metric-card__text").innerHTML = `That's <strong class="primary-color">${currencyFormat.format(Math.abs(costDiff))}</strong> ${costDiff > 0 ? 'over' : 'under'} the national average.`;

    // Emissions Card
    cards[1].querySelector(".metric-card__metric").textContent = `${Math.round(emissions).toLocaleString()} lb.`;
    const trees = Math.ceil(emissions / 48); // 48 lbs per tree per year
    cards[1].querySelector(".metric-card__text").innerHTML = `An extra <strong class="primary-color">${trees.toLocaleString()}</strong> fully grown trees need to be nearby to offset your climate impact.`;

    // Societal Card
    cards[2].querySelector(".metric-card__metric").textContent = currencyFormat.format(societal);
  }

  updateVisibility() {
    const hasState = this.userStateSelected;
    const hasVehicles = this.selectorGroup.confirmedVehicles.length > 0;
    const isDistanceComplete = this.distanceInput && this.distanceInput.isComplete;

    this.views.forEach((view, index) => {
      // 0: Hero, 1: State, 2: Vehicles, 3: Distance, 4: Confirmation
      if (index <= 1) {
        view.style.display = "flex";
      } else if (index === 2) {
        view.style.display = hasState ? "flex" : "none";
      } else if (index === 3) {
        view.style.display = (hasState && hasVehicles) ? "flex" : "none";
      } else if (index === 4) {
        view.style.display = (hasState && isDistanceComplete) ? "flex" : "none";
      }
    });
  }

  complete() {
    if (this.garage) {
      this.garage.current = true;
      garages.push(this.garage);
      saveGarages();
      this.comparisonChart.refresh();
      switchTabs("setup-tab", "comparison-tab");
    }
  }
}

class PlanFlow {
  constructor(root) {
    this.root = root;
    this.views = Array.from(root.querySelectorAll(".view"));
    this.selectorRoot = this.root.querySelector("#plan-vehicle-selector");
    this.distanceRoot = this.root.querySelector("#plan-distance-container");
    this.saveBtn = this.root.querySelector("#save-plan-button");
    this.saveBtn.onclick = () => this.savePlan();
    this.selectorGroup = null;
    this.distanceInput = null;
    this.garage = null;
  }

  start() {
    const currentGarage = garages.find(g => g.current);
    if (!currentGarage) return;

    this.selectorRoot.innerHTML = "";
    this.selectorGroup = new SelectorGroup(this.selectorRoot, true, currentGarage);
    this.distanceRoot.innerHTML = "";
    this.distanceInput = new DistanceInput(this.distanceRoot, this.selectorGroup.confirmedVehicles);
    this.distanceInput.totalMiles = currentGarage.milesDriven;
    this.distanceInput.proportions = [...currentGarage.proportions];
    this.distanceInput.onCompleteChange = () => {
      this.updateGarage();
    };
    this.distanceInput.render();

    this.selectorGroup.onSelectionChange = () => {
      this.distanceInput.updateVehicles(this.selectorGroup.confirmedVehicles);
      this.updateGarage();
    };

    this.updateGarage();
    switchTabs("comparison-tab", "plan-tab");
  }

  updateGarage() {
    const vehicles = this.selectorGroup.confirmedVehicles;
    if (vehicles.length > 0 && this.distanceInput && this.distanceInput.isComplete) {
      this.garage = new Garage(
        vehicles,
        this.distanceInput.proportions,
        this.distanceInput.totalMiles
      );
      this.updateConfirmationView();
    }
  }

  async updateConfirmationView() {
    if (!this.garage) return;

    const currentGarage = garages.find(g => g.current);
    if (!currentGarage) return;

    const emissions = this.garage.getYearlyEmissions();
    const cost = await this.garage.getYearlyCost();
    const societal = this.garage.getSocietalCosts();

    const currentEmissions = currentGarage.getYearlyEmissions();
    const currentCost = await currentGarage.getYearlyCost();
    const currentSocietal = currentGarage.getSocietalCosts();

    const view = this.root.querySelector("#add-confirmation-view");
    const cards = view.querySelectorAll(".metric-card");
    const currencyFormat = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

    // Cost Card
    cards[0].querySelector(".metric-card__metric").textContent = currencyFormat.format(cost);
    const costDiff = cost - currentCost;
    if (costDiff > 0) {
      const costDiffPercent = ComparisonCard._calcDifference(currentCost, cost);
      cards[0].classList.value = "metric-card mdc-card worse";
      cards[0].querySelector(".metric-card__text").innerHTML = `That's <strong class="primary-color">${currencyFormat.format(Math.abs(costDiff))} (${(costDiffPercent * 100).toFixed(1)}%)</strong> ${costDiff >= 0 ? 'more' : 'less'} than your current vehicle use.`;
    } else if (costDiff < 0) {
      const costDiffPercent = ComparisonCard._calcDifference(currentCost, cost);
      cards[0].classList.value = "metric-card mdc-card better";
      cards[0].querySelector(".metric-card__text").innerHTML = `This plan would pay for itself in <strong class="primary-color">${(await this.garage.getTimeToPayoff(currentGarage)).toFixed(1)}</strong> years.`;
    } else {
      cards[0].classList.value = "metric-card mdc-card";
      cards[0].querySelector(".metric-card__text").innerHTML = "That's the same as your current vehicle use.";
    }

    cards[1].querySelector(".metric-card__metric").textContent = `${Math.round(emissions).toLocaleString()} lb.`;
    const emDiff = emissions - currentEmissions;
    if (emDiff != 0) {
      const emDiffPercent = ComparisonCard._calcDifference(currentEmissions, emissions);
      cards[1].classList.value = "metric-card mdc-card " + (emDiff <= 0 ? 'better' : 'worse');
      cards[1].querySelector(".metric-card__text").innerHTML = `Compared to your current vehicle use, switching to this plan would be like <strong class="primary-color">${emDiff >= 0 ? 'burning downn' : 'planting'} ${Math.floor(Math.abs(emDiff / 48))} trees.</strong>`;
    } else {
      cards[1].classList.value = "metric-card mdc-card";
      cards[1].querySelector(".metric-card__text").innerHTML = "That's the same as your current vehicle use.";
    }
    // Societal Card
    cards[2].querySelector(".metric-card__metric").textContent = currencyFormat.format(societal);
    const socDiff = societal - currentSocietal;
    if (socDiff != 0) {
      cards[2].classList.value = "metric-card mdc-card " + (socDiff <= 0 ? 'better' : 'worse');
      cards[2].querySelector(".metric-card__text").innerHTML = `That's <strong class="primary-color">${currencyFormat.format(Math.abs(socDiff))}</strong> ${socDiff >= 0 ? 'more' : 'less'} than your current vehicle use.`;
    } else {
      cards[2].classList.value = "metric-card mdc-card";
      cards[2].querySelector(".metric-card__text").innerHTML = "That's the same as your current vehicle use.";
    }
  }

  savePlan() {
    if (this.garage) {
      // setupFlow is global and has comparisonChart
      setupFlow.comparisonChart.addGarage(this.garage);
      switchTabs("plan-tab", "comparison-tab");
    }
  }
}

class DistanceInput {
  constructor(container, vehicles) {
    this.container = container;
    this.vehicles = vehicles;
    this.totalMiles = 0;
    this.proportions = vehicles.map(() => 1 / vehicles.length);
    this.onCompleteChange = () => { };
    this.render();
  }

  updateVehicles(vehicles) {
    if (vehicles.length !== this.vehicles.length) {
      this.vehicles = vehicles;
      this.proportions = vehicles.map(() => 1 / vehicles.length);
      this.render();
    } else {
      this.vehicles = vehicles;
      this.render();
    }
  }

  get isComplete() {
    return this.totalMiles > 0;
  }

  // Geometry constants for the partial arc
  static START_ANGLE = 0.9 * Math.PI; // 135 degrees (bottom-left)
  static TOTAL_ANGLE = 1.2 * Math.PI;  // 270 degrees
  static RADIUS = 40;
  static CENTER = 50;

  render() {
    const startX = DistanceInput.CENTER + DistanceInput.RADIUS * Math.cos(DistanceInput.START_ANGLE);
    const startY = DistanceInput.CENTER + DistanceInput.RADIUS * Math.sin(DistanceInput.START_ANGLE);
    const endX = DistanceInput.CENTER + DistanceInput.RADIUS * Math.cos(DistanceInput.START_ANGLE + DistanceInput.TOTAL_ANGLE);
    const endY = DistanceInput.CENTER + DistanceInput.RADIUS * Math.sin(DistanceInput.START_ANGLE + DistanceInput.TOTAL_ANGLE);

    // Background arc path
    const bgPath = `M ${startX} ${startY} A ${DistanceInput.RADIUS} ${DistanceInput.RADIUS} 0 1 1 ${endX} ${endY}`;

    this.container.innerHTML = `
      <div class="distance-input-wrapper">
        <div class="donut-container">
          <svg viewBox="0 0 100 100" class="donut-svg">
            <path d="${bgPath}" fill="transparent" stroke="#eee" stroke-width="10" stroke-linecap="round" />
            <g class="segments"></g>
            <g class="handles"></g>
          </svg>
          <div class="center-input">
            <input type="number" step="1" min="0" placeholder="0" class="miles-input" value="${this.totalMiles || ''}">
            <span class="miles-label">daily miles</span>
          </div>
        </div>
        <div class="vehicle-legend"></div>
      </div>
    `;

    this.input = this.container.querySelector(".miles-input");
    this.input.oninput = () => {
      this.totalMiles = parseFloat(this.input.value) || 0;
      this.updateDonut();
      this.updateLegendInputs();
      this.onCompleteChange();
    };

    this.createDonutElements();
    this.updateDonut();
    this.renderLegend();
  }

  createDonutElements() {
    const segmentsG = this.container.querySelector(".segments");
    const handlesG = this.container.querySelector(".handles");
    segmentsG.innerHTML = "";
    handlesG.innerHTML = "";

    const colors = ["#19647E", "#28AFB0", "#F4D35E", "#EE964B", "#F95738"];

    this.proportions.forEach((_, i) => {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("fill", "transparent");
      path.setAttribute("stroke", colors[i % colors.length]);
      path.setAttribute("stroke-width", "10");
      path.setAttribute("stroke-linecap", "round");
      path.classList.add(`segment-${i}`);
      segmentsG.appendChild(path);

      // Handle i is at the end of segment i. We need N-1 handles for N segments.
      if (i < this.vehicles.length - 1) {
        const handle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        handle.setAttribute("r", "5");
        handle.setAttribute("fill", "white");
        handle.setAttribute("stroke", "#999");
        handle.setAttribute("class", "donut-handle");
        handle.style.cursor = "pointer";
        handle.dataset.index = i;

        handle.onpointerdown = (e) => {
          handle.setPointerCapture(e.pointerId);
          const onPointerMove = (moveEvent) => {
            const rect = this.container.querySelector(".donut-svg").getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            let angle = Math.atan2(moveEvent.clientY - centerY, moveEvent.clientX - centerX);

            // Normalize angle to [0, 2PI]
            if (angle < 0) angle += 2 * Math.PI;

            // Rotate so start is at 0
            let normalizedAngle = angle - DistanceInput.START_ANGLE;
            while (normalizedAngle < 0) normalizedAngle += 2 * Math.PI;
            while (normalizedAngle >= 2 * Math.PI) normalizedAngle -= 2 * Math.PI;

            let percent = normalizedAngle / DistanceInput.TOTAL_ANGLE;

            // Handle the "gap"
            if (percent > 1.0) {
              if (normalizedAngle < (DistanceInput.TOTAL_ANGLE + (2 * Math.PI - DistanceInput.TOTAL_ANGLE) / 2)) {
                percent = 1.0;
              } else {
                percent = 0.0;
              }
            }

            this.adjustProportions(i, percent);
            this.updateDonut();
            this.updateLegendInputs();
          };
          handle.onpointermove = onPointerMove;
          handle.onpointerup = () => {
            handle.onpointermove = null;
            handle.releasePointerCapture(e.pointerId);
            this.onCompleteChange();
          };
        };
        handlesG.appendChild(handle);
      }
    });
  }

  updateDonut() {
    let cumulativePercentage = 0;
    this.proportions.forEach((prop, i) => {
      const startA = DistanceInput.START_ANGLE + cumulativePercentage * DistanceInput.TOTAL_ANGLE;
      const startX = DistanceInput.CENTER + DistanceInput.RADIUS * Math.cos(startA);
      const startY = DistanceInput.CENTER + DistanceInput.RADIUS * Math.sin(startA);

      cumulativePercentage += prop;

      const endA = DistanceInput.START_ANGLE + cumulativePercentage * DistanceInput.TOTAL_ANGLE;
      const endX = DistanceInput.CENTER + DistanceInput.RADIUS * Math.cos(endA);
      const endY = DistanceInput.CENTER + DistanceInput.RADIUS * Math.sin(endA);

      const segmentAngle = prop * DistanceInput.TOTAL_ANGLE;
      const largeArc = segmentAngle > Math.PI ? 1 : 0;
      const pathData = `M ${startX} ${startY} A ${DistanceInput.RADIUS} ${DistanceInput.RADIUS} 0 ${largeArc} 1 ${endX} ${endY}`;

      const path = this.container.querySelector(`.segment-${i}`);
      if (path) path.setAttribute("d", pathData);

      const handle = this.container.querySelector(`.donut-handle[data-index="${i}"]`);
      if (handle) {
        handle.setAttribute("cx", endX);
        handle.setAttribute("cy", endY);
      }
    });
  }

  adjustProportions(index, newCumulativePercent) {
    let cumulative = 0;
    const cumulatives = this.proportions.map(p => {
      cumulative += p;
      return cumulative;
    });

    // Handle index corresponds to the cumulative percentage at the end of segment index.
    const prevC = index > 0 ? cumulatives[index - 1] : 0;
    const nextC = index < cumulatives.length - 1 ? cumulatives[index + 1] : 1.0;

    const minPadding = 0.05; // 5% minimum per segment
    const targetC = Math.max(prevC + minPadding, Math.min(nextC - minPadding, newCumulativePercent));

    this.proportions[index] = targetC - prevC;
    this.proportions[index + 1] = nextC - targetC;

    // Other proportions remain unchanged, satisfying the "remain in place" requirement.
  }

  renderLegend() {
    const legend = this.container.querySelector(".vehicle-legend");
    legend.innerHTML = "";
    const colors = ["#19647E", "#28AFB0", "#F4D35E", "#EE964B", "#F95738"];
    this.vehicles.forEach((v, i) => {
      const item = document.createElement("div");
      item.className = "legend-item mdc-card";
      item.style.borderLeft = "0.5rem solid " + colors[i % colors.length];
      const miles = (this.proportions[i] * this.totalMiles).toFixed(1);
      item.innerHTML = `
        <div class="legend-item__info">
          <h3 class="vehicle-information__makemodel">${v.getFullModel()}</h3>
          <small>${v.options}</small>
        </div> 
        <div class="legend-input-wrapper">
            <input type="number" step="1" min="0" class="legend-miles-input" data-index="${i}" value="${miles}">
            <span class="legend-unit">mi</span>
        </div>
      `;

      const legInput = item.querySelector(".legend-miles-input");
      legInput.oninput = () => {
        const newVal = parseFloat(legInput.value) || 0;
        this.updateFromVehicleMiles(i, newVal);
      };

      legend.appendChild(item);
    });
  }

  updateLegendInputs() {
    const inputs = this.container.querySelectorAll(".legend-miles-input");
    inputs.forEach((inp, i) => {
      inp.value = (this.proportions[i] * this.totalMiles).toFixed(0);
    });
  }

  updateFromVehicleMiles(index, miles) {
    let currentMiles = this.proportions.map(p => p * this.totalMiles);
    currentMiles[index] = miles;
    this.totalMiles = currentMiles.reduce((a, b) => a + b, 0);
    this.input.value = this.totalMiles.toFixed(1);

    if (this.totalMiles > 0) {
      this.proportions = currentMiles.map(m => m / this.totalMiles);
    } else {
      this.proportions = this.vehicles.map(() => 1 / this.vehicles.length);
    }

    this.updateDonut();
    const inputs = this.container.querySelectorAll(".legend-miles-input");
    inputs.forEach((inp, i) => {
      if (i !== index) {
        inp.value = (this.proportions[i] * this.totalMiles).toFixed(1);
      }
    });
    this.onCompleteChange();
  }
}

function animateEl(el, keyframes, options) {
  return new Promise((resolve) => {
    var animation = el.animate(keyframes, options)
    animation.onfinish = resolve;
  })
}

async function switchTabs(fromId, toId) {
  const from = document.getElementById(fromId);
  const to = document.getElementById(toId);
  from.style.scrollSnapType = "none";

  await animateEl(from, [
    { opacity: 1, transform: "scale(1)" },
    { opacity: 0, transform: "scale(0.9)" }
  ], { duration: 200, easing: "ease-in" });

  from.hidden = true;
  to.hidden = false;
  to.scrollTop = 0;
  to.style.opacity = "0";

  await animateEl(to, [
    { opacity: 0, transform: "translateY(20px)" },
    { opacity: 1, transform: "translateY(0)" }
  ], { duration: 200, easing: "ease-out" });

  to.style.opacity = "1";
  from.style.scrollSnapType = "";
}

function saveGarages() {
  const serialized = garages.map(g => ({
    proportions: g.proportions,
    milesDriven: g.milesDriven,
    current: g.current,
    vehicles: g.vehicles.map(v => {
      if (v instanceof MotorVehicle) return { type: "MotorVehicle", price: v.purchasePrice, data: v._raw };
      if (v instanceof ElectricBike) return { type: "ElectricBike", price: v.purchasePrice, data: v._raw };
      if (v instanceof Bicycle) return { type: "Bicycle", price: v.purchasePrice };
    })
  }));
  localStorage.setItem("garages", JSON.stringify(serialized));
}

function restoreGarages() {
  const data = localStorage.getItem("garages");
  if (!data) return;

  const parsed = JSON.parse(data);
  garages = parsed.map(g => {
    var vehicles = [];
    for (var v of g.vehicles) {
      switch (v.type) {
        case "MotorVehicle":
          var vehicle = new MotorVehicle(v.data);
          break;
        case "ElectricBike":
          var vehicle = new ElectricBike(v.data);
          break;
        case "Bicycle":
          var vehicle = new Bicycle();
      }
      vehicle.purchasePrice = v.price;
      vehicles.push(vehicle);
    }
    const garage = new Garage(vehicles, g.proportions, g.milesDriven);
    garage.current = g.current;
    return garage;
  });
}