const yaml = require('js-yaml');
const lodash = require('lodash');

class Mapper {
  static placeholderRegex = /{{\s*([^}]+)\s*}}/g;

  constructor(config, variables = {}) {
    this.config = config;
    this.variables = variables;
  }

  _applyTemplate(templatePart, data) {
    if (lodash.isString(templatePart)) {
      return templatePart.replace(Mapper.placeholderRegex, (match, path) => {
        const value = lodash.get(data, path);
        return value !== undefined ? value : match;
      });
    }
    if (lodash.isArray(templatePart)) {
      return templatePart.map(item => this._applyTemplate(item, data));
    }
    if (lodash.isObject(templatePart)) {
      return lodash.mapValues(templatePart, value => this._applyTemplate(value, data));
    }
    return templatePart;
  }

  run(processedData) {
    console.log(`Mapper: Mapping data to format '${this.config.format}'...`);
    
    const enrichedData = {
        ...processedData,
        _meta: { timestamp: new Date().toISOString() },
        variables: this.variables
    };

    switch (this.config.format.toLowerCase()) {
      case 'yaml':
        const finalObject = this._applyTemplate(this.config.template, enrichedData);
        return yaml.dump(finalObject);
      
      case 'json':
        const finalJsonObject = this._applyTemplate(this.config.template, enrichedData);
        return JSON.stringify(finalJsonObject, null, 2);

      case 'csv':
        const headers = this.config.template.headers.join(',');
        const rows = this.config.template.rows.map(rowTemplate => {
          const resolvedRow = rowTemplate.map(cellTemplate => 
            this._applyTemplate(cellTemplate, enrichedData)
          );
          return resolvedRow.join(',');
        });
        return [headers, ...rows].join('\n');

      default:
        throw new Error(`Unsupported output format: ${this.config.format}`);
    }
  }
}

module.exports = Mapper;