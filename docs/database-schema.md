# Connect Guru Database Schema

This document describes the MongoDB collections represented by the NestJS
Mongoose schemas in `src/modules/**/schema`. The default database name is
`connect-guru` (override with `MONGODB_DB_NAME`).

Mongoose keeps model schemas in the application; MongoDB does not automatically
store those definitions as collection validators. To make fields visible to
database schema introspection even when a collection is empty, synchronize
MongoDB JSON Schema validators with:

```powershell
$env:DB_SCHEMA_DRY_RUN = '1'
npm run db:schema:sync
$env:DB_SCHEMA_DRY_RUN = '0'
npm run db:schema:sync
```

Export the same collection definitions to a JSON data-model file with:

```powershell
npm run db:schema:export
```

This writes `docs/connect-guru-atlas-data-model.json` in the
`collections`/`jsonSchema` structure used by MongoDB schema introspection and
includes a `relationships` array linking each logical foreign-key field to its
primary-key collection and field. Relationship entries identify both
collections, both fields, cardinality, and `enforcement: "logical"`.
Apply validators from that JSON file to the configured Atlas database with:

```powershell
npm run db:schema:apply-json
```

This command reads the model file directly and creates or updates each
collection validator. Do not paste the whole model JSON into Compass's
JavaScript or validation editor.

Synchronize declared indexes explicitly (required because `autoIndex` is off):

```powershell
npm run db:indexes:sync
```

This creates missing schema indexes without dropping undeclared or existing
indexes.

The sync command targets `MONGODB_DB_NAME` or `connect-guru`, creates missing
collections, and adds/replaces validators on existing collections. It uses
`validationLevel: moderate` and `validationAction: error`: new documents and
updates to currently valid documents must match the model schema, while
pre-existing invalid documents are not blocked from being read. The MongoDB
account needs permission to create collections and run `collMod`. Review the
dry-run output before applying it to a database.

## Entity relationships

```mermaid
erDiagram
    USERS ||--o| TEACHER_PROFILES : "userId"
    USERS ||--o| STUDENT_PROFILES : "userId"
    USERS ||--o| KYCS : "userId"
    CATEGORIES ||--o{ SUBJECT_ITEMS : "categoryId"
    USERS ||--o{ PACKAGE_ITEMS : "teacherId"
    USERS ||--o{ BOOKINGS : "studentId"
    USERS ||--o{ BOOKINGS : "teacherId"
    BOOKINGS ||--o{ SESSIONS : "bookingId"
    USERS ||--o{ SESSIONS : "studentId"
    USERS ||--o{ SESSIONS : "teacherId"
    USERS ||--o{ PAYMENTS : "studentId"
    USERS ||--o{ PAYMENTS : "teacherId"
    PACKAGE_ITEMS ||--o{ PAYMENTS : "packageId"
    USERS ||--o{ REVIEWS : "studentId"
    USERS ||--o{ REVIEWS : "teacherId"
    USERS ||--o{ NOTIFICATIONS : "userId"
    USERS ||--o{ CONVERSATIONS : "participantOneId / participantTwoId"
    CONVERSATIONS ||--o{ MESSAGES : "conversationId"
    USERS ||--o{ MESSAGES : "senderId"
    USERS ||--o{ AUDIT_LOGS : "adminId"
    USERS ||--o{ BACKUP_RECORDS : "createdBy"
```

Relationships above are logical references based on ID fields. These IDs
remain `String` values for compatibility with existing DTOs and service
comparisons. They are validated as 24-character hexadecimal ObjectId strings,
but do not declare Mongoose `ObjectId` references (`ref`); MongoDB therefore
does not enforce foreign keys or automatically populate or cascade-delete
related records. `subject` in bookings and sessions is a string, not a
reference to `subjectitems`.

The exported relationship metadata is for modeling and documentation. Since
the foreign-key fields are stored as strings while `_id` is a BSON ObjectId,
MongoDB does not provide automatic foreign-key enforcement or Mongoose
population for these links.

All schemas use Mongoose timestamps, so each document also has `createdAt` and
`updatedAt`. Mongoose adds an `_id` field (an `ObjectId`) unless otherwise
configured.

## Collections

### `users`

Defined by `UserSchema`.

| Field | Type | Constraints / default |
|---|---|---|
| `_id` | ObjectId | Automatically generated primary key |
| `createdAt` | Date | Automatically set by Mongoose timestamps |
| `updatedAt` | Date | Automatically set by Mongoose timestamps |
| `firstName` | String | Required, trimmed, 2–50 characters |
| `lastName` | String | Required, trimmed, 2–50 characters |
| `email` | String | Required, unique, lowercase, trimmed |
| `password` | String | Required, excluded from query results by default |
| `role` | String | Required; `student`, `teacher`, `admin`, `super_admin` |
| `gender` | String | Required; `male`, `female`, `other` |
| `phone` | String | Required, unique, trimmed |
| `status` | String | `active`, `inactive`, `suspended`, `banned`; default `active` |
| `isDeleted` | Boolean | Default `false`, indexed |
| `deletedAt` | Date or null | Default `null` |
| `avatar` | String or null | Default `null` |
| `superAdminSecret` | String or null | Default `null`, excluded by default |
| `refreshToken` | String or null | Default `null`, excluded by default |
| `resetPasswordToken` | String or null | Default `null`, excluded by default |
| `resetPasswordExpiresAt` | Date or null | Default `null` |
| `isEmailVerified` | Boolean | Default `false` |
| `emailVerificationOtpHash` | String or null | Default `null`, excluded by default |
| `emailVerificationOtpExpiresAt` | Date or null | Default `null` |
| `emailVerificationAttempts` | Number | Default `0` |
| `rating` | Number | Default `0` |
| `totalReviews` | Number | Default `0` |
| `emailVerificationLastSentAt` | Date or null | Default `null` |
| `settings` | Object | Default `{ notifications: true, emailUpdates: true }` |
| `lastLogin` | Date or null | Default `null` |

### `teacherprofiles`

Defined by `TeacherProfileSchema`.

| Field | Type | Constraints / default |
|---|---|---|
| `_id` | ObjectId | Automatically generated primary key |
| `createdAt` | Date | Automatically set by Mongoose timestamps |
| `updatedAt` | Date | Automatically set by Mongoose timestamps |
| `userId` | String | Required, unique; 24-character ObjectId-formatted logical reference to `users._id` |
| `subjects` | String[] | Default `[]` |
| `education` | String[] | Default `[]` |
| `experience` | String[] | Default `[]` |
| `availability` | String[] | Default `[]` |
| `hourlyRate` | Number | Default `0` |
| `rating` | Number | Default `0` |
| `totalReviews` | Number | Default `0` |
| `bio` | String or null | Default `null` |

### `studentprofiles`

Defined by `StudentProfileSchema`.

| Field | Type | Constraints / default |
|---|---|---|
| `_id` | ObjectId | Automatically generated primary key |
| `createdAt` | Date | Automatically set by Mongoose timestamps |
| `updatedAt` | Date | Automatically set by Mongoose timestamps |
| `userId` | String | Required, unique; 24-character ObjectId-formatted logical reference to `users._id` |
| `preferredSubjects` | String[] | Default `[]` |
| `learningGoals` | String[] | Default `[]` |
| `interests` | String[] | Default `[]` |
| `bio` | String or null | Default `null` |

### `categories`

Defined by `CategorySchema`.

| Field | Type | Constraints / default |
|---|---|---|
| `_id` | ObjectId | Automatically generated primary key |
| `createdAt` | Date | Automatically set by Mongoose timestamps |
| `updatedAt` | Date | Automatically set by Mongoose timestamps |
| `name` | String | Required, unique, trimmed, indexed |
| `description` | String or null | Default `null` |
| `isActive` | Boolean | Default `true` |

### `subjectitems`

Defined by `SubjectSchema`.

| Field | Type | Constraints / default |
|---|---|---|
| `_id` | ObjectId | Automatically generated primary key |
| `createdAt` | Date | Automatically set by Mongoose timestamps |
| `updatedAt` | Date | Automatically set by Mongoose timestamps |
| `name` | String | Required, unique, trimmed, indexed |
| `description` | String or null | Default `null` |
| `categoryId` | String | Required, indexed; 24-character ObjectId-formatted logical reference to `categories._id` |
| `isActive` | Boolean | Default `true` |

### `packageitems`

Defined by `PackageSchema`.

| Field | Type | Constraints / default |
|---|---|---|
| `_id` | ObjectId | Automatically generated primary key |
| `createdAt` | Date | Automatically set by Mongoose timestamps |
| `updatedAt` | Date | Automatically set by Mongoose timestamps |
| `teacherId` | String | Required, indexed; 24-character ObjectId-formatted logical reference to `users._id` |
| `name` | String | Required |
| `description` | String | Required |
| `price` | Number | Required |
| `durationInHours` | Number | Default `1` |
| `sessions` | Number | Default `0` |
| `isActive` | Boolean | Default `true` |

### `bookings`

Defined by `BookingSchema`.

| Field | Type | Constraints / default |
|---|---|---|
| `_id` | ObjectId | Automatically generated primary key |
| `createdAt` | Date | Automatically set by Mongoose timestamps |
| `updatedAt` | Date | Automatically set by Mongoose timestamps |
| `studentId` | String | Required, indexed; 24-character ObjectId-formatted logical reference to `users._id` |
| `teacherId` | String | Required, indexed; 24-character ObjectId-formatted logical reference to `users._id` |
| `subject` | String | Required |
| `status` | String | `pending`, `accepted`, `rejected`, `cancelled`, `completed`; default `pending` |
| `hourlyRate` | Number | Default `0` |
| `notes` | String or null | Default `null` |

### `sessions`

Defined by `SessionSchema`.

| Field | Type | Constraints / default |
|---|---|---|
| `_id` | ObjectId | Automatically generated primary key |
| `createdAt` | Date | Automatically set by Mongoose timestamps |
| `updatedAt` | Date | Automatically set by Mongoose timestamps |
| `bookingId` | String | Required, unique; 24-character ObjectId-formatted logical reference to `bookings._id` |
| `studentId` | String | Required, indexed; 24-character ObjectId-formatted logical reference to `users._id` |
| `teacherId` | String | Required, indexed; 24-character ObjectId-formatted logical reference to `users._id` |
| `subject` | String | Required |
| `scheduledAt` | Date | Required |
| `status` | String | `scheduled`, `in_progress`, `completed`, `cancelled`; default `scheduled` |
| `startedAt` | Date or null | Default `null` |
| `endedAt` | Date or null | Default `null` |
| `notes` | String or null | Default `null` |

### `payments`

Defined by `PaymentSchema`.

| Field | Type | Constraints / default |
|---|---|---|
| `_id` | ObjectId | Automatically generated primary key |
| `createdAt` | Date | Automatically set by Mongoose timestamps |
| `updatedAt` | Date | Automatically set by Mongoose timestamps |
| `studentId` | String | Required, indexed; 24-character ObjectId-formatted logical reference to `users._id` |
| `teacherId` | String | Required, indexed; 24-character ObjectId-formatted logical reference to `users._id` |
| `packageId` | String | Required, indexed; 24-character ObjectId-formatted logical reference to `packageitems._id` |
| `amount` | Number | Required |
| `status` | String | `pending`, `completed`, `failed`, `refunded`; default `pending` |
| `transactionId` | String or null | Default `null` |

### `reviews`

Defined by `ReviewSchema`.

| Field | Type | Constraints / default |
|---|---|---|
| `_id` | ObjectId | Automatically generated primary key |
| `createdAt` | Date | Automatically set by Mongoose timestamps |
| `updatedAt` | Date | Automatically set by Mongoose timestamps |
| `teacherId` | String | Required, indexed; 24-character ObjectId-formatted logical reference to `users._id` |
| `studentId` | String | Required, indexed; 24-character ObjectId-formatted logical reference to `users._id` |
| `rating` | Number | Required, from 1 to 5 |
| `comment` | String or null | Default `null` |

### `kycs`

Defined by `KycSchema`.

| Field | Type | Constraints / default |
|---|---|---|
| `_id` | ObjectId | Automatically generated primary key |
| `createdAt` | Date | Automatically set by Mongoose timestamps |
| `updatedAt` | Date | Automatically set by Mongoose timestamps |
| `userId` | String | Required, unique; 24-character ObjectId-formatted logical reference to `users._id` |
| `documentType` | String | Required |
| `documentUrl` | String | Required |
| `status` | String | `pending`, `approved`, `rejected`; default `pending` |
| `adminNote` | String or null | Default `null` |

### `notifications`

Defined by `NotificationSchema`.

| Field | Type | Constraints / default |
|---|---|---|
| `_id` | ObjectId | Automatically generated primary key |
| `createdAt` | Date | Automatically set by Mongoose timestamps |
| `updatedAt` | Date | Automatically set by Mongoose timestamps |
| `userId` | String | Required, indexed; 24-character ObjectId-formatted logical reference to `users._id` |
| `type` | String | Required, indexed; see notification types below |
| `title` | String | Required, trimmed |
| `message` | String | Required, trimmed |
| `isRead` | Boolean | Default `false`, indexed |
| `link` | String or null | Default `null` |
| `metadata` | Object | Default `{}` |

Notification types: `user_registered`, `user_logged_in`, `booking_created`,
`booking_accepted`, `booking_rejected`, `package_purchased`, `session_started`,
`session_ended`, `payment_completed`, `kyc_approved`, `admin_announcement`.

### `conversations`

Defined by `ConversationSchema`.

| Field | Type | Constraints / default |
|---|---|---|
| `_id` | ObjectId | Automatically generated primary key |
| `createdAt` | Date | Automatically set by Mongoose timestamps |
| `updatedAt` | Date | Automatically set by Mongoose timestamps |
| `participantOneId` | String | Required, indexed; 24-character ObjectId-formatted logical reference to `users._id` |
| `participantTwoId` | String | Required, indexed; 24-character ObjectId-formatted logical reference to `users._id` |
| `lastMessage` | String or null | Default `null` |

### `messages`

Defined by `MessageSchema`.

| Field | Type | Constraints / default |
|---|---|---|
| `_id` | ObjectId | Automatically generated primary key |
| `createdAt` | Date | Automatically set by Mongoose timestamps |
| `updatedAt` | Date | Automatically set by Mongoose timestamps |
| `conversationId` | String | Required, indexed; 24-character ObjectId-formatted logical reference to `conversations._id` |
| `senderId` | String | Required, indexed; 24-character ObjectId-formatted logical reference to `users._id` |
| `content` | String | Required |
| `isRead` | Boolean | Default `false` |

### `auditlogs`

Defined by `AuditLogSchema`.

| Field | Type | Constraints / default |
|---|---|---|
| `_id` | ObjectId | Automatically generated primary key |
| `createdAt` | Date | Automatically set by Mongoose timestamps |
| `updatedAt` | Date | Automatically set by Mongoose timestamps |
| `adminId` | String | Required, indexed; 24-character ObjectId-formatted logical reference to `users._id` |
| `adminEmail` | String | Required, trimmed, indexed |
| `action` | String | Required, indexed; see audit actions below |
| `details` | Object | Default `{}` |
| `ipAddress` | String or null | Default `null`, indexed |
| `userAgent` | String or null | Default `null`, indexed |

Audit actions: `admin_login`, `admin_logout`, `admin_created`, `admin_updated`,
`admin_deleted`, `platform_settings_updated`, `super_admin_login`.

### `backuprecords`

Defined by `BackupRecordSchema`.

| Field | Type | Constraints / default |
|---|---|---|
| `_id` | ObjectId | Automatically generated primary key |
| `createdAt` | Date | Automatically set by Mongoose timestamps |
| `updatedAt` | Date | Automatically set by Mongoose timestamps |
| `backupId` | String | Required, unique, trimmed, indexed |
| `filename` | String | Required, trimmed, indexed |
| `path` | String | Required, trimmed |
| `databaseName` | String | Required, trimmed |
| `status` | String | Default `completed` |
| `sizeInBytes` | Number | Default `0` |
| `createdBy` | String | Required, indexed; 24-character ObjectId-formatted logical reference to `users._id` |

### `systemsettings`

Defined by `SystemSettingsSchema`. A unique `singletonKey` enforces one
platform-settings document.

| Field | Type | Constraints / default |
|---|---|---|
| `_id` | ObjectId | Automatically generated primary key |
| `createdAt` | Date | Automatically set by Mongoose timestamps |
| `updatedAt` | Date | Automatically set by Mongoose timestamps |
| `singletonKey` | String | Required, unique; default `platform` |
| `platformName` | String | Required, trimmed; default `Connect Guru` |
| `supportEmail` | String | Required, trimmed; default `support@connectguru.com` |
| `maintenanceMode` | Boolean | Default `false` |
| `registrationEnabled` | Boolean | Default `true` |
| `commissionPercentage` | Number | Default `10`; between 0 and 100 |
| `defaultCurrency` | String | Default `USD` |
| `timezone` | String | Default `UTC` |
| `smtpHost` | String or null | Default `null` |
| `smtpPort` | Number or null | Default `null` |
| `smtpUser` | String or null | Default `null` |
| `smtpPassword` | String or null | Default `null` |
| `cloudinaryCloudName` | String or null | Default `null` |
| `cloudinaryApiKey` | String or null | Default `null` |
| `cloudinaryApiSecret` | String or null | Default `null` |
| `redisHost` | String | Default `127.0.0.1` |
| `redisPort` | Number | Default `6379` |
| `redisPassword` | String or null | Default `null` |
| `jwtAccessTokenExpiry` | String | Default `15m` |
| `jwtRefreshTokenExpiry` | String | Default `7d` |

## Index and integrity notes

- Run `npm run db:indexes:sync` to explicitly create every declared Mongoose
  index while `autoIndex` is disabled. This is additive and idempotent; it does
  not drop indexes that are not declared in the schemas. MongoDB can reject a
  unique-index build if existing data contains duplicates; the command surfaces
  that failure rather than deleting or modifying records.
- Reference fields have indexes for their owning queries. Unique constraints
  include user email and phone, profile `userId`, category and subject names,
  KYC `userId`, backup `backupId`, one session per booking, one review per
  student-teacher pair, one canonical conversation pair, and non-null payment
  transaction IDs.
- The `payments.packageId` and `backuprecords.createdBy` reference fields are
  indexed; the settings singleton uses a unique `singletonKey` index.
- Compound indexes support dashboard filters and list queries by role/status,
  participant/status, scheduled time, payment status, notification read state,
  audit actor/action, package/subject activity, and chat ordering.
- `systemsettings` uses a unique `singletonKey` and keyed upserts to enforce
  one platform-settings document. Index sync backfills the key if exactly one
  legacy document exists and stops if multiple documents need manual merging.
- Conversation participants are normalized before validation so the compound
  uniqueness constraint applies regardless of which participant starts a chat.
- Numeric fields for prices, rates, durations, sessions, payments, and
  commission percentage enforce non-negative or bounded values where applicable.
- `autoIndex` is disabled in the database connection configuration. Ensure
  indexes are created through the project's deployment or migration process.
- Several settings fields hold credentials. Store production secrets in a
  secret manager or protected environment configuration rather than exposing
  them through APIs.

### Declared index inventory

| Collection | Indexes |
|---|---|
| `users` | Unique `email`, unique `phone`, `isDeleted`, `(role, status, isDeleted)`, `(isDeleted, createdAt desc)` |
| `teacherprofiles` | Unique `userId` |
| `studentprofiles` | Unique `userId` |
| `categories` | Unique `name` |
| `subjectitems` | Unique `name`, `categoryId`, `(categoryId, isActive)` |
| `packageitems` | `teacherId`, `(teacherId, isActive)` |
| `bookings` | `studentId`, `teacherId`, `(studentId, status, createdAt desc)`, `(teacherId, status, createdAt desc)` |
| `sessions` | Unique `bookingId`, `studentId`, `teacherId`, `(studentId, status, scheduledAt)`, `(teacherId, status, scheduledAt)` |
| `payments` | `studentId`, `teacherId`, `packageId`, `(studentId, status, createdAt desc)`, `(teacherId, status, createdAt desc)`, partial unique `transactionId` when it is a string |
| `reviews` | `teacherId`, `studentId`, unique `(teacherId, studentId)` |
| `kycs` | Unique `userId` |
| `notifications` | `userId`, `type`, `isRead`, `(userId, isRead, createdAt desc)` |
| `conversations` | `participantOneId`, `participantTwoId`, unique `(participantOneId, participantTwoId)` |
| `messages` | `conversationId`, `senderId`, `(conversationId, createdAt)`, `(conversationId, isRead)` |
| `auditlogs` | `adminId`, `adminEmail`, `action`, `ipAddress`, `userAgent`, `(adminId, createdAt desc)`, `(action, createdAt desc)` |
| `backuprecords` | Unique `backupId`, `filename`, `createdBy` |
| `systemsettings` | Unique `singletonKey` |
