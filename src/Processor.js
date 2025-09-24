const lodash = require('lodash');

class Processor {
  constructor(config) {
    this.config = config;
  }

  _validate(collectedData) {
    console.log("Processor: Validating required data...");
    const missingPaths = [];
    for (const path of this.config.requiredData) {
      if (!lodash.has(collectedData, path)) {
        missingPaths.push(path);
      }
    }

    if (missingPaths.length > 0) {
      throw new Error(`Processor validation failed. Missing data for use case '${this.config.name}':\n- ${missingPaths.join('\n- ')}`);
    }
    console.log("Processor: Validation successful.");
  }

  run(collectedData) {
    this._validate(collectedData);

    // This is a simplified way to handle JS functions in YAML.
    // In a production system, you might load these from modules.
    if (typeof this.config.logic !== 'function') {
      throw new Error("Processor error: 'logic' must be a function. Check your YAML configuration.");
    }

    console.log(`Processor: Applying logic for '${this.config.name}'...`);
    return this.config.logic(collectedData);
  }
}

module.exports = Processor;