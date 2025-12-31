import bcrypt from 'bcryptjs';

class PasswordService {
  constructor() {
    this.saltRounds = 10;
  }

  /**
   * Hash a plain text password
   * @param {string} plainPassword - The plain text password
   * @returns {Promise<string>} The hashed password
   */
  async hashPassword(plainPassword) {
    try {
      const salt = await bcrypt.genSalt(this.saltRounds);
      const hashedPassword = await bcrypt.hash(plainPassword, salt);
      return hashedPassword;
    } catch (error) {
      console.error('Password hashing error:', error);
      throw new Error('Failed to hash password');
    }
  }

  /**
   * Compare a plain text password with a hashed password
   * @param {string} plainPassword - The plain text password
   * @param {string} hashedPassword - The hashed password
   * @returns {Promise<boolean>} True if passwords match
   */
  async comparePassword(plainPassword, hashedPassword) {
    try {
      const isMatch = await bcrypt.compare(plainPassword, hashedPassword);
      return isMatch;
    } catch (error) {
      console.error('Password comparison error:', error);
      throw new Error('Failed to compare passwords');
    }
  }

  /**
   * Validate password strength
   * @param {string} password - The password to validate
   * @returns {object} Validation result with errors array
   */
  validatePasswordStrength(password) {
    const errors = [];

    if (!password || password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }

    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (!/[0-9]/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    if (!/[!@#$%^&*]/.test(password)) {
      errors.push('Password must contain at least one special character (!@#$%^&*)');
    }

    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }
}

export default PasswordService;
