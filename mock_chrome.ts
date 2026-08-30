export function assert(condition: any, msg?: string): asserts condition {
  if (!condition) {
    throw new Error('Assertion failed: ' + (msg || ''));
  }
}

export const loadTimeData = {
  data: {} as Record<string, any>,
  valueExists(id: string): boolean {
    return id in this.data;
  },
  getValue(id: string): any {
    return this.data[id];
  },
  getString(id: string): string {
    return this.data[id] || '';
  },
  getBoolean(id: string): boolean {
    return !!this.data[id];
  },
  getInteger(id: string): number {
    return parseInt(this.data[id], 10);
  }
};

(window as any).loadTimeData = loadTimeData;
