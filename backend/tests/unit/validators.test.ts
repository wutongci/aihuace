import { Validators } from '../../src/utils/validators';

describe('Validators', () => {
  describe('isValidEmail', () => {
    it('should validate correct email addresses', () => {
      expect(Validators.isValidEmail('test@example.com')).toBe(true);
      expect(Validators.isValidEmail('user.name@company.co.uk')).toBe(true);
      expect(Validators.isValidEmail('123@456.cn')).toBe(true);
    });

    it('should reject invalid email addresses', () => {
      expect(Validators.isValidEmail('notanemail')).toBe(false);
      expect(Validators.isValidEmail('@example.com')).toBe(false);
      expect(Validators.isValidEmail('test@')).toBe(false);
      expect(Validators.isValidEmail('test@example')).toBe(false);
      expect(Validators.isValidEmail('')).toBe(false);
    });
  });

  describe('isValidUsername', () => {
    it('should validate correct usernames', () => {
      expect(Validators.isValidUsername('user123')).toBe(true);
      expect(Validators.isValidUsername('test_user')).toBe(true);
      expect(Validators.isValidUsername('User_123')).toBe(true);
      expect(Validators.isValidUsername('abc')).toBe(true); // 3 chars minimum
    });

    it('should reject invalid usernames', () => {
      expect(Validators.isValidUsername('ab')).toBe(false); // Too short
      expect(Validators.isValidUsername('a'.repeat(51))).toBe(false); // Too long
      expect(Validators.isValidUsername('user-name')).toBe(false); // Contains hyphen
      expect(Validators.isValidUsername('user name')).toBe(false); // Contains space
      expect(Validators.isValidUsername('用户')).toBe(false); // Non-ASCII
      expect(Validators.isValidUsername('')).toBe(false);
    });
  });

  describe('isStrongPassword', () => {
    it('should validate strong passwords', () => {
      expect(Validators.isStrongPassword('Test123456')).toBe(true);
      expect(Validators.isStrongPassword('MyP@ssw0rd')).toBe(true);
      expect(Validators.isStrongPassword('Abcdef123')).toBe(true);
    });

    it('should reject weak passwords', () => {
      expect(Validators.isStrongPassword('test123')).toBe(false); // Too short
      expect(Validators.isStrongPassword('test123456')).toBe(false); // No uppercase
      expect(Validators.isStrongPassword('TEST123456')).toBe(false); // No lowercase
      expect(Validators.isStrongPassword('TestPassword')).toBe(false); // No number
      expect(Validators.isStrongPassword('12345678')).toBe(false); // Only numbers
      expect(Validators.isStrongPassword('')).toBe(false);
    });
  });

  describe('isValidUrl', () => {
    it('should validate correct URLs', () => {
      expect(Validators.isValidUrl('http://example.com')).toBe(true);
      expect(Validators.isValidUrl('https://www.example.com')).toBe(true);
      expect(Validators.isValidUrl('https://example.com/path?query=1')).toBe(true);
      expect(Validators.isValidUrl('ftp://files.example.com')).toBe(true);
    });

    it('should reject invalid URLs', () => {
      expect(Validators.isValidUrl('not a url')).toBe(false);
      expect(Validators.isValidUrl('example.com')).toBe(false); // Missing protocol
      expect(Validators.isValidUrl('http://')).toBe(false);
      expect(Validators.isValidUrl('')).toBe(false);
    });
  });

  describe('isValidFileSize', () => {
    it('should validate file sizes within limits', () => {
      expect(Validators.isValidFileSize(1024 * 1024, 10)).toBe(true); // 1MB < 10MB
      expect(Validators.isValidFileSize(5 * 1024 * 1024, 10)).toBe(true); // 5MB < 10MB
      expect(Validators.isValidFileSize(10 * 1024 * 1024, 10)).toBe(true); // 10MB = 10MB
    });

    it('should reject files exceeding limits', () => {
      expect(Validators.isValidFileSize(11 * 1024 * 1024, 10)).toBe(false); // 11MB > 10MB
      expect(Validators.isValidFileSize(100 * 1024 * 1024, 10)).toBe(false); // 100MB > 10MB
    });
  });

  describe('isValidFileType', () => {
    it('should validate allowed file types', () => {
      expect(Validators.isValidFileType('document.pdf', ['pdf', 'doc'])).toBe(true);
      expect(Validators.isValidFileType('image.JPG', ['jpg', 'png'])).toBe(true); // Case insensitive
      expect(Validators.isValidFileType('file.with.dots.txt', ['txt'])).toBe(true);
    });

    it('should reject disallowed file types', () => {
      expect(Validators.isValidFileType('script.exe', ['pdf', 'doc'])).toBe(false);
      expect(Validators.isValidFileType('noextension', ['pdf'])).toBe(false);
      expect(Validators.isValidFileType('', ['pdf'])).toBe(false);
    });
  });

  describe('sanitizeHtml', () => {
    it('should escape HTML special characters', () => {
      expect(Validators.sanitizeHtml('<script>alert("XSS")</script>'))
        .toBe('&lt;script&gt;alert(&quot;XSS&quot;)&lt;&#x2F;script&gt;');
      expect(Validators.sanitizeHtml('<div>Hello</div>'))
        .toBe('&lt;div&gt;Hello&lt;&#x2F;div&gt;');
      expect(Validators.sanitizeHtml("It's a test"))
        .toBe('It&#x27;s a test');
    });

    it('should handle normal text', () => {
      expect(Validators.sanitizeHtml('Normal text')).toBe('Normal text');
      expect(Validators.sanitizeHtml('')).toBe('');
    });
  });

  describe('truncateText', () => {
    it('should truncate long text', () => {
      const longText = 'This is a very long text that needs to be truncated';
      expect(Validators.truncateText(longText, 20)).toBe('This is a very lo...');
      expect(Validators.truncateText(longText, 20, '…')).toBe('This is a very long…');
    });

    it('should not truncate short text', () => {
      expect(Validators.truncateText('Short text', 20)).toBe('Short text');
      expect(Validators.truncateText('', 20)).toBe('');
    });
  });
});