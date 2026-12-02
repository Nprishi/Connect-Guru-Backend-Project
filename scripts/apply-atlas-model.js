require('dotenv/config');

const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

async function applyAtlasModel() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI must be set before applying the model.');
  }

  const modelPath = path.resolve(
    process.env.DB_SCHEMA_MODEL_PATH ??
      'docs/connect-guru-atlas-data-model.json',
  );
  const model = JSON.parse(fs.readFileSync(modelPath, 'utf8'));
  const databaseName = process.env.MONGODB_DB_NAME ?? 'connect-guru';

  if (!model.collections || typeof model.collections !== 'object') {
    throw new Error('The model JSON must contain a collections object.');
  }

  await mongoose.connect(uri, { dbName: databaseName });

  try {
    const database = mongoose.connection.db;
    if (!database) {
      throw new Error('MongoDB connection did not expose a database.');
    }

    for (const [namespace, collection] of Object.entries(model.collections)) {
      const collectionName =
        collection.ns?.split('.').pop() ?? namespace.split('.').pop();
      const schema = collection.jsonSchema;

      if (!collectionName || !schema?.properties) {
        throw new Error(`Invalid schema definition for "${namespace}".`);
      }

      const options = {
        validator: { $jsonSchema: schema },
        validationLevel: 'moderate',
        validationAction: 'error',
      };

      try {
        await database.createCollection(collectionName, options);
      } catch (error) {
        if (
          !error ||
          typeof error !== 'object' ||
          !('code' in error) ||
          error.code !== 48
        ) {
          throw error;
        }

        await database.command({
          collMod: collectionName,
          ...options,
        });
      }

      console.info(`Schema applied: ${databaseName}.${collectionName}`);
    }
  } finally {
    await mongoose.disconnect();
  }
}

applyAtlasModel().catch((error) => {
  console.error('Failed to apply Atlas model:', error);
  process.exitCode = 1;
});
