const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const Engine = require('./src/Engine');

async function main() {
  const configFile = process.argv[2];
  if (!configFile) {
    console.error("Usage: node index.js <path-to-config-file>");
    process.exit(1);
  }

  console.log(`Loading configuration from: ${configFile}`);
  const configPath = path.resolve(configFile);
  const config = yaml.load(fs.readFileSync(configPath, 'utf8'));

  // A small enhancement to dynamically set the date
  const timePeriodDays = config.variables?.timePeriodDays || 30;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - timePeriodDays);
  const minCompletedTime = startDate.toISOString();

  // Inject the dynamic date into the collector config if the placeholder exists
  let configString = JSON.stringify(config);
  configString = configString.replace('{{_meta.minCompletedTime}}', minCompletedTime);
  const finalConfig = JSON.parse(configString);

  const engine = new Engine(finalConfig);
  await engine.run();
}

main();