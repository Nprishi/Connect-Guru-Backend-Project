import 'dotenv/config';

import { writeFileSync } from 'fs';
import mongoose, { Schema, SchemaType } from 'mongoose';
import { resolve } from 'path';
import { AuditLogSchema } from '../src/modules/super-admin/schema/audit-log.schema';
import { BackupRecordSchema } from '../src/modules/super-admin/schema/backup.schema';
import { BookingSchema } from '../src/modules/bookings/schema/booking.schema';
import { CategorySchema } from '../src/modules/categories/schema/category.schema';
import { ConversationSchema } from '../src/modules/chat/schema/conversation.schema';
import { KycSchema } from '../src/modules/kyc/schema/kyc.schema';
import { MessageSchema } from '../src/modules/chat/schema/message.schema';
import { NotificationSchema } from '../src/modules/notifications/schema/notification.schema';
import { PackageSchema } from '../src/modules/packages/schema/package.schema';
import { PaymentSchema } from '../src/modules/payments/schema/payment.schema';
import { ReviewSchema } from '../src/modules/reviews/schema/review.schema';
import { SessionSchema } from '../src/modules/sessions/schema/session.schema';
import { StudentProfileSchema } from '../src/modules/students/schema/student-profile.schema';
import { SubjectSchema } from '../src/modules/subjects/schema/subject.schema';
import {
  SYSTEM_SETTINGS_SINGLETON_KEY,
  SystemSettingsSchema,
} from '../src/modules/super-admin/schema/system-settings.schema';
import { TeacherProfileSchema } from '../src/modules/teachers/schema/teacher-profile.schema';
import { UserSchema } from '../src/modules/users/schema/user.schema';

type JsonSchemaProperty = {
  bsonType: string | string[];
  properties?: Record<string, JsonSchemaProperty>;
  required?: string[];
  items?: JsonSchemaProperty;
  enum?: unknown[];
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  additionalProperties?: boolean;
};

const schemas: Array<{ name: string; schema: Schema }> = [
  { name: 'User', schema: UserSchema },
  { name: 'TeacherProfile', schema: TeacherProfileSchema },
  { name: 'StudentProfile', schema: StudentProfileSchema },
  { name: 'Category', schema: CategorySchema },
  { name: 'SubjectItem', schema: SubjectSchema },
  { name: 'PackageItem', schema: PackageSchema },
  { name: 'Booking', schema: BookingSchema },
  { name: 'Session', schema: SessionSchema },
  { name: 'Payment', schema: PaymentSchema },
  { name: 'Review', schema: ReviewSchema },
  { name: 'Kyc', schema: KycSchema },
  { name: 'Notification', schema: NotificationSchema },
  { name: 'Conversation', schema: ConversationSchema },
  { name: 'Message', schema: MessageSchema },
  { name: 'AuditLog', schema: AuditLogSchema },
  { name: 'BackupRecord', schema: BackupRecordSchema },
  { name: 'SystemSettings', schema: SystemSettingsSchema },
];

const relationships = [
  ['users', '_id', 'teacherprofiles', 'userId', 'one-to-one'],
  ['users', '_id', 'studentprofiles', 'userId', 'one-to-one'],
  ['users', '_id', 'kycs', 'userId', 'one-to-one'],
  ['categories', '_id', 'subjectitems', 'categoryId', 'one-to-many'],
  ['users', '_id', 'packageitems', 'teacherId', 'one-to-many'],
  ['users', '_id', 'bookings', 'studentId', 'one-to-many'],
  ['users', '_id', 'bookings', 'teacherId', 'one-to-many'],
  ['bookings', '_id', 'sessions', 'bookingId', 'one-to-zero-or-one'],
  ['users', '_id', 'sessions', 'studentId', 'one-to-many'],
  ['users', '_id', 'sessions', 'teacherId', 'one-to-many'],
  ['users', '_id', 'payments', 'studentId', 'one-to-many'],
  ['users', '_id', 'payments', 'teacherId', 'one-to-many'],
  ['packageitems', '_id', 'payments', 'packageId', 'one-to-many'],
  ['users', '_id', 'reviews', 'studentId', 'one-to-many'],
  ['users', '_id', 'reviews', 'teacherId', 'one-to-many'],
  ['users', '_id', 'notifications', 'userId', 'one-to-many'],
  ['users', '_id', 'conversations', 'participantOneId', 'one-to-many'],
  ['users', '_id', 'conversations', 'participantTwoId', 'one-to-many'],
  ['conversations', '_id', 'messages', 'conversationId', 'one-to-many'],
  ['users', '_id', 'messages', 'senderId', 'one-to-many'],
  ['users', '_id', 'auditlogs', 'adminId', 'one-to-many'],
  ['users', '_id', 'backuprecords', 'createdBy', 'one-to-many'],
].map(
  ([
    primaryCollection,
    primaryField,
    foreignCollection,
    foreignField,
    cardinality,
  ]) => ({
    primaryKey: {
      collection: primaryCollection,
      field: primaryField,
    },
    foreignKey: {
      collection: foreignCollection,
      field: foreignField,
    },
    cardinality,
    enforcement: 'logical',
  }),
);

function getPathBsonType(path: SchemaType): JsonSchemaProperty {
  const instance = path.instance;

  if (instance === 'Array') {
    const arrayPath = path as SchemaType & {
      caster?: SchemaType;
      $embeddedSchemaType?: SchemaType;
    };
    const itemPath = arrayPath.$embeddedSchemaType ?? arrayPath.caster;
    if (!itemPath) {
      throw new Error('Cannot determine an array item schema.');
    }

    return {
      bsonType: 'array',
      items: getPathBsonType(itemPath),
    };
  }

  if (instance === 'Mixed') {
    return {
      bsonType: 'object',
      ...(path.path === 'settings'
        ? {
            properties: {
              notifications: { bsonType: 'bool' },
              emailUpdates: { bsonType: 'bool' },
            },
            additionalProperties: false,
          }
        : {}),
    };
  }

  const bsonTypes: Record<string, string | string[]> = {
    String: 'string',
    Number: ['double', 'int', 'long', 'decimal'],
    Boolean: 'bool',
    Date: 'date',
    ObjectId: 'objectId',
    Buffer: 'binData',
  };
  const bsonType = bsonTypes[instance];

  if (!bsonType) {
    throw new Error(`Unsupported Mongoose schema type "${instance}".`);
  }

  const options = path.options as Record<string, unknown>;
  const supportedBsonTypes = Array.isArray(bsonType) ? bsonType : [bsonType];
  const result: JsonSchemaProperty = {
    bsonType:
      options.default === null ? [...supportedBsonTypes, 'null'] : bsonType,
  };

  const enumValues = (path as SchemaType & { enumValues?: unknown[] })
    .enumValues;
  if (enumValues?.length) {
    result.enum = enumValues;
  }

  for (const [option, keyword] of [
    ['min', 'minimum'],
    ['max', 'maximum'],
    ['minlength', 'minLength'],
    ['maxlength', 'maxLength'],
  ] as const) {
    const value = options[option];
    if (typeof value === 'number') {
      result[keyword] = value;
    }
  }

  if (options.match instanceof RegExp) {
    result.pattern = options.match.source;
  }

  return result;
}

function toMongoJsonSchema(schema: Schema) {
  const properties: Record<string, JsonSchemaProperty> = {
    _id: { bsonType: 'objectId' },
  };
  const required = ['_id'];

  for (const [name, path] of Object.entries(schema.paths)) {
    if (name === '_id' || name === '__v') {
      continue;
    }

    properties[name] = getPathBsonType(path);

    if (path.isRequired) {
      required.push(name);
    }
  }

  if (schema.options.timestamps) {
    properties.createdAt = { bsonType: 'date' };
    properties.updatedAt = { bsonType: 'date' };
    required.push('createdAt', 'updatedAt');
  }

  if (typeof schema.options.versionKey === 'string') {
    properties[schema.options.versionKey] = { bsonType: 'int' };
  }

  return {
    bsonType: 'object',
    required,
    properties,
    additionalProperties: false,
  };
}

async function syncDatabaseSchema() {
  const databaseName = process.env.MONGODB_DB_NAME ?? 'connect-guru';
  const validators = schemas.map(({ name, schema }) => {
    const model = mongoose.model(name, schema);
    return {
      collectionName: model.collection.collectionName,
      validator: { $jsonSchema: toMongoJsonSchema(schema) },
    };
  });

  if (process.argv.includes('--sync-indexes')) {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error('MONGODB_URI must be set before syncing indexes.');
    }

    await mongoose.connect(uri, { dbName: databaseName });
    try {
      const database = mongoose.connection.db;
      if (!database) {
        throw new Error('MongoDB connection did not expose a database.');
      }

      const settingsModel = mongoose.model(
        'SystemSettings',
        SystemSettingsSchema,
      );
      const settingsCollection =
        database.collection(settingsModel.collection.collectionName);
      const settingsDocuments = await settingsCollection
        .find({}, { projection: { _id: 1 } })
        .limit(2)
        .toArray();

      if (settingsDocuments.length > 1) {
        throw new Error(
          'Cannot enforce the system-settings singleton: more than one settings document exists. Merge or remove duplicates, then rerun.',
        );
      }

      if (settingsDocuments.length === 1) {
        await settingsCollection.updateOne(
          { _id: settingsDocuments[0]._id },
          { $set: { singletonKey: SYSTEM_SETTINGS_SINGLETON_KEY } },
        );
      }

      for (const { name, schema } of schemas) {
        const model = mongoose.model(name, schema);
        await model.createIndexes();
        console.info(
          `Indexes synced: ${databaseName}.${model.collection.collectionName}`,
        );
      }
    } finally {
      await mongoose.disconnect();
    }
    return;
  }

  if (process.argv.includes('--export-model')) {
    const exportPath = resolve(
      process.env.DB_SCHEMA_EXPORT_PATH ??
        'docs/connect-guru-atlas-data-model.json',
    );
    const collections = Object.fromEntries(
      validators.map(({ collectionName, validator }) => {
        const namespace = `${databaseName}.${collectionName}`;
        return [
          namespace,
          {
            ns: namespace,
            jsonSchema: validator.$jsonSchema,
          },
        ];
      }),
    );
    const namespacedRelationships = relationships.map((relationship) => ({
      ...relationship,
      primaryKey: {
        ...relationship.primaryKey,
        collection: `${databaseName}.${relationship.primaryKey.collection}`,
      },
      foreignKey: {
        ...relationship.foreignKey,
        collection: `${databaseName}.${relationship.foreignKey.collection}`,
      },
    }));

    writeFileSync(
      exportPath,
      `${JSON.stringify(
        { collections, relationships: namespacedRelationships },
        null,
        2,
      )}\n`,
      'utf8',
    );
    console.info(`Data model JSON exported to ${exportPath}`);
    return;
  }

  if (process.env.DB_SCHEMA_DRY_RUN === '1') {
    for (const { collectionName, validator } of validators) {
      const propertyNames = Object.keys(validator.$jsonSchema.properties);
      console.info(`${collectionName}: ${propertyNames.join(', ')}`);
    }
    return;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI must be set before syncing database schemas.');
  }

  await mongoose.connect(uri, { dbName: databaseName });
  try {
    const database = mongoose.connection.db;
    if (!database) {
      throw new Error('MongoDB connection did not expose a database.');
    }

    for (const { collectionName, validator } of validators) {
      try {
        await database.createCollection(collectionName, {
          validator,
          validationLevel: 'moderate',
          validationAction: 'error',
        });
      } catch (error) {
        if (
          !error ||
          typeof error !== 'object' ||
          !('code' in error) ||
          // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
          error.code !== 48
        ) {
          throw error;
        }

        await database.command({
          collMod: collectionName,
          validator,
          validationLevel: 'moderate',
          validationAction: 'error',
        });
      }

      console.info(
        `Schema validator synced: ${databaseName}.${collectionName}`,
      );
    }
  } finally {
    await mongoose.disconnect();
  }
}

syncDatabaseSchema().catch((error: unknown) => {
  console.error('Database schema synchronization failed:', error);
  process.exitCode = 1;
});
