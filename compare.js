const EPA_API = "https://fueleconomy.gov/ws/rest/";

class Vehicle {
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
    this.make = data.make;
    this.model = data.model;
    this.fuelType = "Electricity";
    this.cityKwHMi = data.range.mixed / data.batteryCapacity;
    this.cityMPG = 33.7 * this.cityKwHMi - 0.169;
    this.options = data.text;
    this.type = data.type;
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
}

class MotorVehicle extends Vehicle {
  constructor(epaResponse) {
    super();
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
      this.cityMPGE = parseInt(epaResponse.cityA08);
      this.highwayMPGE = parseInt(epaResponse.highwayA08);
    }
  }

  getMetrics() {
    const isElectric = this.fuelType === "Electricity" && !this.isPlugInHybrid;
    const groups = [];

    if (isElectric) {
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
}

class Bicycle extends Vehicle {
  constructor(){
    super();
    this.options = "Standard";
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
    if (this.fuelPrices) {
      return this.fuelPrices;
    }
    return EPA.call("fuelprices");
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
  constructor(parent, group) {
    parent.appendChild(
      document.importNode(document.getElementById("vehicle-selection-card").content, true)
    );
    this.el = parent.lastElementChild;
    this.el.selector = this;
    this.active = false;
    this.detailsEl = this.el.querySelector(".vehicle-selection-details");
    this.actionsEl = this.el.querySelector(".vehicle-selection-actions");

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
      // Not handled yet
    }
  }

  _clearDetails() {
    this.detailsEl.innerHTML = "";
    this.actionsEl.style.display = "none";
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
            this.actionsEl.style.display = "flex";
          });
        });
      });
    });
  }

  _setupBikeSelection() {
    this.actionsEl.style.display = "flex";
    this.selection = { type: "bike" };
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
    if (this.selection.type == "car") {
      var badgeImage = document.createElement("img");
      badgeImage.src = "https://carimagesapi.com/brand-logo?width=400&make=" + this.vehicle.make;
      this.el.querySelector(".make-graphic").innerHTML = "";
      this.el.querySelector(".make-graphic").appendChild(badgeImage);
    } else {
      this.el.querySelector(".make-graphic").innerHTML = '<span class="material-icons">' + ((this.selection.type == "bike") ? "pedal" : "electric") + '_bike</span>';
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
    if (this.selection.type == "car") {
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
    switch (this.selection.type) {
      case "car":
        this.vehicle = new MotorVehicle(await EPA.call("vehicle/" + this.selection.id));
        break;
      case "bike":
        this.vehicle = new Bicycle();
    }
    await this.prepareInformation();
    this._flipTo(this.el.querySelector(".vehicle-card__confirmed-content"));
    this.group.addSelector();
  }
}

class SelectorGroup {
  constructor(root) {
    this.root = root;
    this.selectors = [];
    this.addSelector();
  }
  addSelector() {
    this.selectors.push(new VehicleSelector(this.root, this));
  }
}

class SetupSelectorGroup extends SelectorGroup {
  constructor(el, root) {
    super(el, root)
  }
}

function animateEl(el, keyframes, options) {
  return new Promise((resolve) => {
    var animation = el.animate(keyframes, options)
    animation.onfinish = resolve;
  })
}