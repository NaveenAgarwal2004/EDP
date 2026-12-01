import mongoose from 'mongoose';
import { env } from './env';

export const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 4000,
    });
    console.info(`✅ MongoDB connected: ${conn.connection.host}`);

    // Auto-seed admin role if ADMIN_EMAIL user exists
    await seedAdminRole();
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    if (env.NODE_ENV === 'production') {
      process.exit(1);
    } else {
      console.warn('⚠️ Server running in development mode (database offline). Health and routes active.');
    }
  }
};

const seedAdminRole = async (): Promise<void> => {
  try {
    if (!mongoose.models.User) {
      return;
    }
    const User = mongoose.model('User');
    const adminUser = await User.findOne({ email: env.ADMIN_EMAIL });
    if (adminUser && adminUser.get('role') !== 'admin') {
      adminUser.set('role', 'admin');
      await adminUser.save();
      console.info(`✅ Admin role assigned to ${env.ADMIN_EMAIL}`);
    }
  } catch {
    // User model may not exist yet during initial setup — silently skip
  }
};
