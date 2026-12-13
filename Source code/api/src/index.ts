import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';

import env from './config/env';
import connectDB from './config/db';
import routes from './routes';
import errorHandler from './middlewares/error.middleware';
import { UPLOAD_DIR } from './config/upload';
import { checkExpiredCertifications } from './services/certification.service';
import { checkAndNotifyExpiringCertifications } from './services/notification.service';
import { attachLiveDiseaseWebSocket } from './services/liveDiseaseStream.service';
import { attachPhoneCameraWebSocket } from './services/phoneCameraStream.service';

const app = express();
const CERTIFICATION_CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;

const runCertificationNotificationCheck = async () => {
  try {
    const expired = await checkExpiredCertifications();
    const expiring = await checkAndNotifyExpiringCertifications();
    console.log(
      `Certification check completed: ${expired.updatedCount} expired, ${expiring.notified} expiring notifications created`
    );
  } catch (error: any) {
    console.error('Certification notification check failed:', error.message);
  }
};

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(morgan('dev'));

// Serve static files from uploads directory
app.use('/uploads', express.static(UPLOAD_DIR));

app.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Agri-Trace API v2.0',
    blockchain:
      env.CONTRACT_ADDRESS && env.BLOCKCHAIN_PRIVATE_KEY
        ? 'configured'
        : 'not-configured',
  });
});

app.use('/api/v1', routes);
app.use(errorHandler);

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

const start = async () => {
  try {
    await connectDB(env.DB_URI);
    console.log('MongoDB connected');

    const server = app.listen(env.PORT, () => {
      console.log(`Server running at http://localhost:${env.PORT}`);
      console.log(`API base: http://localhost:${env.PORT}/api/v1`);
      console.log(`Live disease WebSocket: ws://localhost:${env.PORT}${env.LIVE_DISEASE_PATH}`);
      console.log(`Blockchain RPC: ${env.BLOCKCHAIN_RPC_URL}`);
      console.log(`Contract: ${env.CONTRACT_ADDRESS || 'NOT SET'}`);
    });

    void runCertificationNotificationCheck();
    const certificationTimer = setInterval(
      runCertificationNotificationCheck,
      CERTIFICATION_CHECK_INTERVAL_MS
    );
    certificationTimer.unref();
    attachLiveDiseaseWebSocket(server);
    attachPhoneCameraWebSocket(server);
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

start();

export default app;
