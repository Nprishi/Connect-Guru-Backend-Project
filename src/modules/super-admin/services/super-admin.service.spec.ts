import { ConfigService } from '@nestjs/config';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';

import { NotificationsService } from '../../notifications/services/notifications.service';
import {
  SYSTEM_SETTINGS_SINGLETON_KEY,
  SystemSettings,
} from '../schema/system-settings.schema';
import { SuperAdminService } from './super-admin.service';

describe('SuperAdminService system settings', () => {
  let moduleRef: TestingModule;
  let service: SuperAdminService;
  let findOneAndUpdate: jest.Mock;

  beforeEach(async () => {
    const settings = { singletonKey: SYSTEM_SETTINGS_SINGLETON_KEY };
    findOneAndUpdate = jest.fn().mockReturnValue({
      lean: () => ({
        exec: async () => settings,
      }),
    });

    moduleRef = await Test.createTestingModule({
      providers: [
        SuperAdminService,
        ...[
          'User',
          'Booking',
          'Payment',
          'Kyc',
          'Category',
          'SubjectItem',
          'Session',
          'AuditLog',
          'BackupRecord',
        ].map((modelName) => ({
          provide: getModelToken(modelName),
          useValue: {},
        })),
        {
          provide: getModelToken(SystemSettings.name),
          useValue: { findOneAndUpdate },
        },
        { provide: NotificationsService, useValue: {} },
        { provide: ConfigService, useValue: {} },
      ],
    }).compile();

    service = moduleRef.get(SuperAdminService);
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  it('initializes or reads the single platform settings document by its key', async () => {
    const result = await service.getSystemSettings();

    expect(findOneAndUpdate).toHaveBeenCalledWith(
      { singletonKey: SYSTEM_SETTINGS_SINGLETON_KEY },
      { $setOnInsert: {} },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    expect(result.data).toEqual({
      singletonKey: SYSTEM_SETTINGS_SINGLETON_KEY,
    });
  });
});
