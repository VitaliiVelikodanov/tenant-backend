import { AppService } from './app.service';
import { AppController } from './app.controller';

describe('AppController', () => {
  const appController = new AppController(new AppService());

  describe('health', () => {
    it('should return health response', () => {
      const response = appController.getHealth();

      expect(response.status).toBe('ok');
      expect(response.service).toBe('tenant-backend');
      expect(typeof response.timestamp).toBe('string');
    });
  });
});
