"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const ProviderController_1 = require("../controllers/ProviderController");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
const providerController = new ProviderController_1.ProviderController();
// Apply authentication to all routes
router.use(auth_1.authenticateToken);
/**
 * @swagger
 * components:
 *   schemas:
 *     Provider:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *           description: Provider name
 *         supportedRegions:
 *           type: array
 *           items:
 *             type: string
 *           description: List of supported regions
 *         status:
 *           type: string
 *           enum: [available, unavailable, error]
 *           description: Provider status
 *         instanceTypes:
 *           type: array
 *           items:
 *             type: string
 *           description: Available instance types
 *     CostComparison:
 *       type: object
 *       properties:
 *         provider:
 *           type: string
 *         instanceType:
 *           type: string
 *         hourlyCost:
 *           type: number
 *         monthlyEstimate:
 *           type: number
 *         currency:
 *           type: string
 *         breakdown:
 *           type: object
 *           properties:
 *             compute:
 *               type: number
 *             storage:
 *               type: number
 *             network:
 *               type: number
 *             other:
 *               type: number
 */
/**
 * @swagger
 * /api/providers:
 *   get:
 *     summary: Get all available cloud providers
 *     tags: [Providers]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Providers retrieved successfully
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
 *                     $ref: '#/components/schemas/Provider'
 *       401:
 *         description: Unauthorized
 */
router.get('/', providerController.getProviders.bind(providerController));
/**
 * @swagger
 * /api/providers/{provider}/regions:
 *   get:
 *     summary: Get supported regions for a provider
 *     tags: [Providers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: provider
 *         required: true
 *         schema:
 *           type: string
 *           enum: [aws, azure, gcp]
 *     responses:
 *       200:
 *         description: Regions retrieved successfully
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
 *                     type: string
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Provider not found
 */
router.get('/:provider/regions', providerController.getRegions.bind(providerController));
/**
 * @swagger
 * /api/providers/{provider}/instance-types:
 *   get:
 *     summary: Get available instance types for a provider
 *     tags: [Providers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: provider
 *         required: true
 *         schema:
 *           type: string
 *           enum: [aws, azure, gcp]
 *       - in: query
 *         name: region
 *         schema:
 *           type: string
 *         description: Region to get instance types for
 *     responses:
 *       200:
 *         description: Instance types retrieved successfully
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
 *                     type: string
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Provider not found
 */
router.get('/:provider/instance-types', providerController.getInstanceTypes.bind(providerController));
/**
 * @swagger
 * /api/providers/costs:
 *   post:
 *     summary: Compare costs across providers
 *     tags: [Providers]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - config
 *             properties:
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
 *     responses:
 *       200:
 *         description: Cost comparison retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   additionalProperties:
 *                     $ref: '#/components/schemas/CostComparison'
 *       401:
 *         description: Unauthorized
 */
router.post('/costs', providerController.compareCosts.bind(providerController));
/**
 * @swagger
 * /api/providers/health:
 *   get:
 *     summary: Check health status of all providers
 *     tags: [Providers]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Provider health status retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   additionalProperties:
 *                     type: object
 *                     properties:
 *                       status:
 *                         type: string
 *                         enum: [healthy, unhealthy, unknown]
 *                       lastChecked:
 *                         type: string
 *                         format: date-time
 *                       responseTime:
 *                         type: number
 *       401:
 *         description: Unauthorized
 */
router.get('/health', providerController.checkProvidersHealth.bind(providerController));
exports.default = router;
//# sourceMappingURL=providers.js.map