/**
 * Dependency Injection Container
 * Provides service registration and resolution for tools and agents
 */

export type ServiceFactory<T> = () => T;

export class DependencyContainer {
  private services: Map<string, any> = new Map();
  private factories: Map<string, ServiceFactory<any>> = new Map();
  private singletons: Map<string, any> = new Map();

  /**
   * Register a service instance directly
   */
  registerInstance<T>(name: string, instance: T): void {
    this.services.set(name, instance);
  }

  /**
   * Register a factory function for lazy instantiation
   */
  registerFactory<T>(name: string, factory: ServiceFactory<T>, singleton: boolean = true): void {
    this.factories.set(name, factory);
    if (!singleton) {
      // Mark as non-singleton by not adding to singletons map
      this.singletons.delete(name);
    }
  }

  /**
   * Register a singleton service (created on first resolve)
   */
  registerSingleton<T>(name: string, factory: ServiceFactory<T>): void {
    this.factories.set(name, factory);
  }

  /**
   * Resolve a service by name
   */
  resolve<T>(name: string): T {
    // Check for direct instance
    if (this.services.has(name)) {
      return this.services.get(name) as T;
    }

    // Check for cached singleton
    if (this.singletons.has(name)) {
      return this.singletons.get(name) as T;
    }

    // Check for factory
    if (this.factories.has(name)) {
      const factory = this.factories.get(name)!;
      const instance = factory();
      
      // Cache as singleton by default
      this.singletons.set(name, instance);
      
      return instance as T;
    }

    throw new Error(`Service '${name}' not registered in container`);
  }

  /**
   * Check if a service is registered
   */
  has(name: string): boolean {
    return this.services.has(name) || this.factories.has(name);
  }

  /**
   * Get all registered service names
   */
  getRegisteredServices(): string[] {
    const serviceNames = new Set([
      ...this.services.keys(),
      ...this.factories.keys()
    ]);
    return Array.from(serviceNames);
  }

  /**
   * Clear all registrations (useful for testing)
   */
  clear(): void {
    this.services.clear();
    this.factories.clear();
    this.singletons.clear();
  }
}

// Global container instance
export const container = new DependencyContainer();
