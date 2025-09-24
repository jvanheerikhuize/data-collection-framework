const axios = require('axios');
const lodash = require('lodash');

class Collector {
  static placeholderRegex = /{{\s*([^}]+)\s*}}/g;

  constructor(config, variables = {}) {
    this.steps = config.steps;
    this.variables = variables;
  }

  _resolvePlaceholders(requestConfig, context) {
    // Combine variables and step context for resolution
    const fullContext = { ...context, variables: this.variables };
    let configString = JSON.stringify(requestConfig);

    // First, resolve environment variables like {{_env.VAR_NAME}}
    configString = configString.replace(/{{\s*_env\.([^}]+)\s*}}/g, (match, varName) => {
      if (process.env[varName]) {
        return JSON.stringify(process.env[varName]);
      }
      throw new Error(`Environment variable not found: ${varName}`);
    });

    // Then, resolve other placeholders
    const resolvedString = configString.replace(Collector.placeholderRegex, (match, path) => {
      const value = lodash.get(fullContext, path);
      if (value === undefined) {
        throw new Error(`Failed to resolve placeholder: {{${path}}}. Value not found.`);
      }
      return JSON.stringify(value);
    });

    return JSON.parse(resolvedString);
  }

  async run() {
    const collectedData = {};
    for (const step of this.steps) {
      console.log(`Collector: Executing step '${step.id}'...`);
      const resolvedRequest = this._resolvePlaceholders(step.request, collectedData);
      try {
        const response = await axios(resolvedRequest);
        collectedData[step.id] = response.data;
      } catch (error) {
        throw new Error(`Collector step '${step.id}' failed: ${error.message}`);
      }
    }
    return collectedData;
  }
}

module.exports = Collector;