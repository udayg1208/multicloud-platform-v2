"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const MigrationController_1 = require("../controllers/MigrationController");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../middleware/validation");
const migrationValidation_1 = require("../validation/migrationValidation");
const router = express_1.default.Router();
const migrationController = new MigrationController_1.MigrationController();
// Apply authentication to all routes
router.use(auth_1.authenticateToken);
/**
 * @swagger
 * components:
 *   schemas:
 *     MigrationRequest:
 *       type: object
 *       required:
 *         - sourceProvider
 *         - targetProvider
 *         - applicationId
 *       properties:
 *         sourceProvider:
 *           type: string
 *           enum: [aws, azure, gcp]
 *           description: Current cloud provider
 *         targetProvider:
 *           type: string
 *           enum: [aws, azure, gcp]
 *           description: Target cloud provider
 *         applicationId:
 *           type: string
 *           description: Application ID to migrate
 *         strategy:
 *           type: string
 *           enum: [blue-green, rolling, cold]
 *           description: Migration strategy
 *         timeout:
 *           type: integer
 *           description: Migration timeout in milliseconds
 *         rollbackOnFailure:
 *           type: boolean
 *           description: Whether to rollback on failure
 *     MigrationResult:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         sourceProvider:
 *           type: string
 *         targetProvider:
 *           type: string
 *         migratedInstanceId:
 *           type: string
 *         newEndpoint:
 *           type: string
 *         migrationTime:
 *           type: integer
 *         errors:
 *           type: array
 *           items:
 *             type: string
 *     CostEstimate:
 *       type: object
 *       properties:
 *         sourceCost:
 *           type: number
 *         targetCost:
 *           type: number
 *         savings:
 *           type: number
 *         currency:
 *           type: string
 */
/**
 * @swagger
 * /api/migration/switch:
 *   post:
 *     summary: Switch application between cloud providers
 *     tags: [Migration]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/MigrationRequest'
 *     responses:
 *       200:
 *         description: Migration completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/MigrationResult'
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Application not found
 */
router.post('/switch', (0, validation_1.validateRequest)(migrationValidation_1.migrationValidationSchemas.switch), migrationController.switchProvider.bind(migrationController));
/**
 * @swagger
 * /api/migration/validate:
 *   post:
 *     summary: Validate migration feasibility
 *     tags: [Migration]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - sourceProvider
 *               - targetProvider
 *               - applicationId
 *             properties:
 *               sourceProvider:
 *                 type: string
 *                 enum: [aws, azure, gcp]
 *               targetProvider:
 *                 type: string
 *                 enum: [aws, azure, gcp]
 *               applicationId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Migration validation completed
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
 *                     canMigrate:
 *                       type: boolean
 *                     issues:
 *                       type: array
 *                       items:
 *                         type: string
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 */
router.post('/validate', (0, validation_1.validateRequest)(migrationValidation_1.migrationValidationSchemas.validate), migrationController.validateMigration.bind(migrationController));
/**
 * @swagger
 * /api/migration/cost-estimate:
 *   post:
 *     summary: Estimate migration costs
 *     tags: [Migration]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - sourceProvider
 *               - targetProvider
 *               - config
 *             properties:
 *               sourceProvider:
 *                 type: string
 *                 enum: [aws, azure, gcp]
 *               targetProvider:
 *                 type: string
 *                 enum: [aws, azure, gcp]
 *               config:
 *                 type: object
 *                 properties:
 *                   resources:
 *                     type: object
 *                     properties:
 *                       cpu:
 *                         type: string
 *                       memory:
 *                         type: string
 *                   region:
 *                     type: string
 *               durationHours:
 *                 type: integer
 *                 description: Duration to calculate costs for
 *     responses:
 *       200:
 *         description: Cost estimate completed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/CostEstimate'
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 */
router.post('/cost-estimate', (0, validation_1.validateRequest)(migrationValidation_1.migrationValidationSchemas.costEstimate), migrationController.estimateCosts.bind(migrationController));
/**
 * @swagger
 * /api/migration/history:
 *   get:
 *     summary: Get migration history
 *     tags: [Migration]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: applicationId
 *         schema:
 *           type: string
 *         description: Filter by application ID
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *         description: Maximum number of records to return
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [success, failed, in_progress]
 *         description: Filter by migration status
 *     responses:
 *       200:
 *         description: Migration history retrieved successfully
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
 *                       sourceProvider:
 *                         type: string
 *                       targetProvider:
 *                         type: string
 *                       status:
 *                         type: string
 *                         enum: [success, failed, in_progress]
 *                       strategy:
 *                         type: string
 *                       migrationTime:
 *                         type: integer
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *       401:
 *         description: Unauthorized
 */
router.get('/history', migrationController.getMigrationHistory.bind(migrationController));
/**
 * @swagger
 * /api/migration/status/{migrationId}:
 *   get:
 *     summary: Get migration status
 *     tags: [Migration]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: migrationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Migration status retrieved successfully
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
 *                     id:
 *                       type: string
 *                     status:
 *                       type: string
 *                       enum: [pending, in_progress, completed, failed, cancelled]
 *                     progress:
 *                       type: integer
 *                     startedAt:
 *                       type: string
 *                       format: date-time
 *                     completedAt:
 *                       type: string
 *                       format: date-time
 *                     result:
 *                       $ref: '#/components/schemas/MigrationResult'
 *       404:
 *         description: Migration not found
 *       401:
 *         description: Unauthorized
 */
router.get('/status/:migrationId', migrationController.getMigrationStatus.bind(migrationController));
exports.default = router;
//# sourceMappingURL=migration.js.map