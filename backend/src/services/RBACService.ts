export enum Role {
  ADMIN = 'admin',
  USER = 'user',
  READ_ONLY = 'read_only',
  OPERATOR = 'operator'
}

export enum Permission {
  // Application permissions
  CREATE_APPLICATION = 'create_application',
  READ_APPLICATION = 'read_application',
  UPDATE_APPLICATION = 'update_application',
  DELETE_APPLICATION = 'delete_application',
  START_APPLICATION = 'start_application',
  STOP_APPLICATION = 'stop_application',
  
  // Provider permissions
  READ_PROVIDERS = 'read_providers',
  COMPARE_COSTS = 'compare_costs',
  
  // Migration permissions
  EXECUTE_MIGRATION = 'execute_migration',
  READ_MIGRATION_HISTORY = 'read_migration_history',
  
  // Monitoring permissions
  READ_METRICS = 'read_metrics',
  READ_LOGS = 'read_logs',
  
  // Admin permissions
  MANAGE_USERS = 'manage_users',
  MANAGE_TENANTS = 'manage_tenants',
  VIEW_ANALYTICS = 'view_analytics'
}

export interface Tenant {
  id: string;
  name: string;
  domain?: string;
  settings: {
    maxApplications: number;
    allowedProviders: string[];
    budgetLimit: number;
  };
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  tenantId: string;
  permissions: Permission[];
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
}

export class RBACService {
  private users: Map<string, User> = new Map();
  private tenants: Map<string, Tenant> = new Map();
  private rolePermissions: Map<Role, Permission[]> = new Map();

  constructor() {
    this.initializeRolePermissions();
    this.initializeSampleData();
  }

  private initializeRolePermissions() {
    this.rolePermissions.set(Role.ADMIN, Object.values(Permission));
    this.rolePermissions.set(Role.USER, [
      Permission.CREATE_APPLICATION,
      Permission.READ_APPLICATION,
      Permission.UPDATE_APPLICATION,
      Permission.DELETE_APPLICATION,
      Permission.START_APPLICATION,
      Permission.STOP_APPLICATION,
      Permission.READ_PROVIDERS,
      Permission.COMPARE_COSTS,
      Permission.EXECUTE_MIGRATION,
      Permission.READ_MIGRATION_HISTORY,
      Permission.READ_METRICS,
      Permission.READ_LOGS
    ]);
    this.rolePermissions.set(Role.READ_ONLY, [
      Permission.READ_APPLICATION,
      Permission.READ_PROVIDERS,
      Permission.COMPARE_COSTS,
      Permission.READ_MIGRATION_HISTORY,
      Permission.READ_METRICS,
      Permission.READ_LOGS
    ]);
    this.rolePermissions.set(Role.OPERATOR, [
      Permission.READ_APPLICATION,
      Permission.UPDATE_APPLICATION,
      Permission.START_APPLICATION,
      Permission.STOP_APPLICATION,
      Permission.READ_PROVIDERS,
      Permission.EXECUTE_MIGRATION,
      Permission.READ_METRICS,
      Permission.READ_LOGS
    ]);
  }

  private initializeSampleData() {
    // Create sample tenant
    const tenant: Tenant = {
      id: 'tenant_1',
      name: 'Acme Corporation',
      domain: 'acme.com',
      settings: {
        maxApplications: 100,
        allowedProviders: ['aws', 'azure', 'gcp'],
        budgetLimit: 10000
      },
      createdAt: new Date().toISOString()
    };
    
    this.tenants.set(tenant.id, tenant);

    // Create sample users
    const adminUser: User = {
      id: 'user_admin',
      email: 'admin@acme.com',
      name: 'Admin User',
      role: Role.ADMIN,
      tenantId: tenant.id,
      permissions: this.rolePermissions.get(Role.ADMIN)!,
      isActive: true,
      createdAt: new Date().toISOString()
    };

    const normalUser: User = {
      id: 'user_normal',
      email: 'user@acme.com',
      name: 'Regular User',
      role: Role.USER,
      tenantId: tenant.id,
      permissions: this.rolePermissions.get(Role.USER)!,
      isActive: true,
      createdAt: new Date().toISOString()
    };

    this.users.set(adminUser.id, adminUser);
    this.users.set(normalUser.id, normalUser);
  }

  hasPermission(userId: string, permission: Permission): boolean {
    const user = this.users.get(userId);
    if (!user || !user.isActive) return false;

    return user.permissions.includes(permission);
  }

  hasAnyPermission(userId: string, permissions: Permission[]): boolean {
    return permissions.some(permission => this.hasPermission(userId, permission));
  }

  getUser(userId: string): User | undefined {
    return this.users.get(userId);
  }

  getUsersByTenant(tenantId: string): User[] {
    return Array.from(this.users.values()).filter(user => user.tenantId === tenantId);
  }

  createUser(userData: Omit<User, 'id' | 'permissions' | 'createdAt'>): User {
    const user: User = {
      ...userData,
      id: `user_${Date.now()}`,
      permissions: this.rolePermissions.get(userData.role) || [],
      createdAt: new Date().toISOString()
    };

    this.users.set(user.id, user);
    return user;
  }

  updateUser(userId: string, updates: Partial<User>): User | null {
    const user = this.users.get(userId);
    if (!user) return null;

    // If role changed, update permissions
    if (updates.role && updates.role !== user.role) {
      updates.permissions = this.rolePermissions.get(updates.role) || [];
    }

    const updatedUser = { ...user, ...updates };
    this.users.set(userId, updatedUser);
    return updatedUser;
  }

  deleteUser(userId: string): boolean {
    return this.users.delete(userId);
  }

  createTenant(tenantData: Omit<Tenant, 'id' | 'createdAt'>): Tenant {
    const tenant: Tenant = {
      ...tenantData,
      id: `tenant_${Date.now()}`,
      createdAt: new Date().toISOString()
    };

    this.tenants.set(tenant.id, tenant);
    return tenant;
  }

  getTenant(tenantId: string): Tenant | undefined {
    return this.tenants.get(tenantId);
  }

  updateTenant(tenantId: string, updates: Partial<Tenant>): Tenant | null {
    const tenant = this.tenants.get(tenantId);
    if (!tenant) return null;

    const updatedTenant = { ...tenant, ...updates };
    this.tenants.set(tenantId, updatedTenant);
    return updatedTenant;
  }

  checkTenantLimits(tenantId: string, currentApplications: number): boolean {
    const tenant = this.tenants.get(tenantId);
    if (!tenant) return false;

    return currentApplications < tenant.settings.maxApplications;
  }

  isProviderAllowed(tenantId: string, provider: string): boolean {
    const tenant = this.tenants.get(tenantId);
    if (!tenant) return false;

    return tenant.settings.allowedProviders.includes(provider);
  }

  getTenantBudgetUsage(tenantId: string, currentSpend: number): {
    budget: number;
    used: number;
    remaining: number;
    percentage: number;
    overBudget: boolean;
  } {
    const tenant = this.tenants.get(tenantId);
    const budget = tenant?.settings.budgetLimit || 0;
    
    return {
      budget,
      used: currentSpend,
      remaining: budget - currentSpend,
      percentage: budget > 0 ? (currentSpend / budget) * 100 : 0,
      overBudget: currentSpend > budget
    };
  }

  // Audit logging
  logAccess(userId: string, action: string, resource: string, success: boolean): void {
    const auditLog = {
      userId,
      action,
      resource,
      success,
      timestamp: new Date().toISOString(),
      ip: '127.0.0.1' // In real implementation, get from request
    };

    console.log('AUDIT:', auditLog);
    // In real implementation, store in database or logging system
  }
}
