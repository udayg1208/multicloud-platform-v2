"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const MonitoringController_1 = require("../controllers/MonitoringController");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../middleware/validation");
const monitoringValidation_1 = require("../validation/monitoringValidation");
const router = express_1.default.Router();
const monitoringController = new MonitoringController_1.MonitoringController();
// Apply authentication to all routes
router.use(auth_1.authenticateToken);
/**
 * @swagger
 * components:
 *   schemas:
 *     HealthCheck:
 *       type: object
 *       properties:
 *         status:
 *           type: string
 *           enum: [healthy, unhealthy, unknown]
 *         responseTime:
 *           type: number
 *         lastChecked:
 *           type: string
 *           format: date-time
 *         details:
 *           type: object
 *           additionalProperties:
 *             type: any
 *     Metrics:
 *       type: object
 *       properties:
 *         cpuUtilization:
 *           type: number
 *         memoryUtilization:
 *           type: number
 *         networkIn:
 *           type: number
 *         networkOut:
 *           type: number
 *         diskUsage:
 *           type: number
 *         timestamp:
 *           type: string
 *           format: date-time
 *     LogEntry:
 *       type: object
 *       properties:
 *         timestamp:
 *           type: string
 *           format: date-time
 *         level:
 *           type: string
 *           enum: [INFO, WARN, ERROR, DEBUG]
 *         message:
 *           type: string
 *         source:
 *           type: string
 *         metadata:
 *           type: object
 *           additionalProperties:
 *             type: any
 */
/**
 * @swagger
 * /api/monitoring/health/{applicationId}:
 *   get:
 *     summary: Get health status of an application
 *     tags: [Monitoring]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: applicationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Health status retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/HealthCheck'
 *       404:
 *         description: Application not found
 *       401:
 *         description: Unauthorized
 */
router.get('/health/:applicationId', monitoringController.getHealth.bind(monitoringController));
/**
 * @swagger
 * /api/monitoring/metrics/{applicationId}:
 *   get:
 *     summary: Get metrics for an application
 *     tags: [Monitoring]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: applicationId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: startTime
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Start time for metrics
 *       - in: query
 *         name: endTime
 *         schema:
 *           type: string
 *           format: date-time
 *         description: End time for metrics
 *       - in: query
 *         name: interval
 *         schema:
 *           type: string
 *           enum: [1m, 5m, 15m, 1h, 6h, 24h]
 *         description: Time interval for metrics
 *     responses:
 *       200:
 *         description: Metrics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Metrics'
 *       404:
 *         description: Application not found
 *       401:
 *         description: Unauthorized
 */
router.get('/metrics/:applicationId', (0, validation_1.validateRequest)(monitoringValidation_1.monitoringValidationSchemas.getMetrics), monitoringController.getMetrics.bind(monitoringController));
/**
 * @swagger
 * /api/monitoring/logs/{applicationId}:
 *   get:
 *     summary: Get logs for an application
 *     tags: [Monitoring]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: applicationId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: startTime
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Start time for logs
 *       - in: query
 *         name: endTime
 *         schema:
 *           type: string
 *           format: date-time
 *         description: End time for logs
 *       - in: query
 *         name: level
 *         schema:
 *           type: string
 *           enum: [INFO, WARN, ERROR, DEBUG]
 *         description: Log level filter
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *         description: Maximum number of log entries to return
 *     responses:
 *       200:
 *         description: Logs retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/LogEntry'
 *       404:
 *         description: Application not found
 *       401:
 *         description: Unauthorized
 */
router.get('/logs/:applicationId', (0, validation_1.validateRequest)(monitoringValidation_1.monitoringValidationSchemas.getLogs), monitoringController.getLogs.bind(monitoringController));
/**
 * @swagger
 * /api/monitoring/alerts:
 *   get:
 *     summary: Get alerts for all applications
 *     tags: [Monitoring]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: severity
 *         schema:
 *           type: string
 *           enum: [low, medium, high, critical]
 *         description: Alert severity filter
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, resolved, acknowledged]
 *         description: Alert status filter
 *     responses:
 *       200:
 *         description: Alerts retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       applicationId:
 *                         type: string
 *                       severity:
 *                         type: string
 *                         enum: [low, medium, high, critical]
 *                       status:
 *                         type: string
 *                         enum: [active, resolved, acknowledged]
 *                       message:
 *                         type: string
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *       401:
 *         description: Unauthorized
 */
router.get('/alerts', monitoringController.getAlerts.bind(monitoringController));
/**
 * @swagger
 * /api/monitoring/summary:
 *   get:
 *     summary: Get monitoring summary for all applications
 *     tags: [Monitoring]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Monitoring summary retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalApplications:
 *                       type: integer
 *                     healthyApplications:
 *                       type: integer
 *                     unhealthyApplications:
 *                       type: integer
 *                     totalAlerts:
 *                       type: integer
 *                     criticalAlerts:
 *                       type: integer
 *                     providers:
 *                       type: object
 *                       additionalProperties:
 *                         type: object
 *                         properties:
 *                           applications:
 *                             type: integer
 *                           healthy:
 *                             type: integer
 *       401:
 *         description: Unauthorized
 */
router.get('/summary', monitoringController.getSummary.bind(monitoringController));
exports.default = router;
//# sourceMappingURL=monitoring.js.map