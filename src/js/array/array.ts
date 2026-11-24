

export function groupBy<T extends object>(items: T[], fn: (item: T) => string): Record<string, T[]> {
    const result: any = {};
    items.forEach((item) => {
      if (result[fn(item)] === undefined) {
        result[fn(item)] = [];
      }
      result[fn(item)].push(item);
    });
    return result;
    // return Object.entries(result);
  }