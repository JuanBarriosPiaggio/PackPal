// Storage interface for the packing list application
// Currently using in-memory storage as per requirements

export interface IStorage {
  // Placeholder for future storage needs
  // The packing list app doesn't require persistent storage at this time
}

export class MemStorage implements IStorage {
  constructor() {
    // Placeholder storage implementation
  }
}

export const storage = new MemStorage();
