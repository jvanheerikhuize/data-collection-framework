const Collector = require('./Collector');
const Processor = require('./Processor');
const Mapper = require('./Mapper');

class Engine {
  constructor(config) {
    this.collector = new Collector(config.collector, config.variables);
    this.processor = new Processor(config.useCase);
    this.mapper = new Mapper(config.output, config.variables);
  }

  async run() {
    try {
      // Layer 1
      const rawData = await this.collector.run();
      console.log("\n--- Raw Data Collected ---");
      // console.log(JSON.stringify(rawData, null, 2)); // Uncomment for deep inspection

      // Layer 2
      const processedData = this.processor.run(rawData);
      console.log("\n--- Processed Use Case Data ---");
      console.log(JSON.stringify(processedData, null, 2));

      // Layer 3
      const finalOutput = this.mapper.run(processedData);
      console.log("\n--- Final Mapped Output ---");
      console.log(finalOutput);
      
      return finalOutput;

    } catch (error) {
      console.error("\n--- FRAMEWORK ERROR ---");
      console.error(error.message);
      process.exit(1);
    }
  }
}

module.exports = Engine;