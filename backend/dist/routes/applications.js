"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const ApplicationController_1 = require("../controllers/ApplicationController");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../middleware/validation");
const applicationValidation_1 = require("../validation/applicationValidation");
const router = express_1.default.Router();
const applicationController = new ApplicationController_1.ApplicationController();
// Apply authentication to all routes
router.use(auth_1.authenticateToken);
/**
 * @swagger
 * components:
 *   schemas:
 *     Application:
 *       type: object
 *       required:
 *         - name
 *         - image
 *         - provider
 *       properties:
 *         id:
 *           type: string
 *           description: Application unique identifier
 *         name:
 *           type: string
 *           description: Application name
 *         image:
 *           type: string
 *           description: Docker image
 *         provider:
 *           type: string
 *           enum: [aws, azure, gcp]
 *           description: Cloud provider
 *         status:
 *           type: string
 *           enum: [running, stopped, pending, terminated]
 *           description: Application status
 *         endpoint:
 *           type: string
 *           description: Application endpoint URL
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Creation timestamp
 */
/**
 * @swagger
 * /api/applications:
 *   post:
 *     summary: Deploy a new application
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - image
 *               - provider
 *             properties:
 *               name:
 *                 type: string
 *               image:
 *                 type: string
 *               provider:
 *                 type: string
 *                 enum: [aws, azure, gcp]
 *               region:
 *                 type: string
 *               port:
 *                 type: number
 *               environment:
 *                 type: object
 *                 additionalProperties:
 *                   type: string
 *               resources:
 *                 type: object
 *                 properties:
 *                   cpu:
 *                     type: string
 *                   memory:
 *                     type: string
 *     responses:
 *       201:
 *         description: Application deployed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Application'
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 */
router.post('/', (0, validation_1.validateRequest)(applicationValidation_1.applicationValidationSchemas.create), applicationController.createApplication.bind(applicationController));
/**
 * @swagger
 * /api/applications:
 *   get:
 *     summary: Get all applications
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Applications retrieved successfully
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
 *                     $ref: '#/components/schemas/Application'
 *       401:
 *         description: Unauthorized
 */
router.get('/', applicationController.getApplications.bind(applicationController));
/**
 * @swagger
 * /api/applications/{id}:
 *   get:
 *     summary: Get application by ID
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Application retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Application'
 *       404:
 *         description: Application not found
 *       401:
 *         description: Unauthorized
 */
router.get('/:id', applicationController.getApplication.bind(applicationController));
/**
 * @swagger
 * /api/applications/{id}:
 *   put:
 *     summary: Update application
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               environment:
 *                 type: object
 *                 additionalProperties:
 *                   type: string
 *               resources:
 *                 type: object
 *                 properties:
 *                   cpu:
 *                     type: string
 *                   memory:
 *                     type: string
 *     responses:
 *       200:
 *         description: Application updated successfully
 *       404:
 *         description: Application not found
 *       401:
 *         description: Unauthorized
 */
router.put('/:id', (0, validation_1.validateRequest)(applicationValidation_1.applicationValidationSchemas.update), applicationController.updateApplication.bind(applicationController));
/**
 * @swagger
 * /api/applications/{id}/start:
 *   post:
 *     summary: Start application
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Application started successfully
 *       404:
 *         description: Application not found
 *       401:
 *         description: Unauthorized
 */
router.post('/:id/start', applicationController.startApplication.bind(applicationController));
/**
 * @swagger
 * /api/applications/{id}/stop:
 *   post:
 *     summary: Stop application
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Application stopped successfully
 *       404:
 *         description: Application not found
 *       401:
 *         description: Unauthorized
 */
router.post('/:id/stop', applicationController.stopApplication.bind(applicationController));
/**
 * @swagger
 * /api/applications/{id}:
 *   delete:
 *     summary: Delete application
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Application deleted successfully
 *       404:
 *         description: Application not found
 *       401:
 *         description: Unauthorized
 */
router.delete('/:id', applicationController.deleteApplication.bind(applicationController));
exports.default = router;
//# sourceMappingURL=applications.js.map