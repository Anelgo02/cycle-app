import type { TrustedCircle } from '@/domain/circles/types';

export interface CirclesRepository {
  listCircles(): TrustedCircle[];
  createCircle(ownerId: string, name: string): TrustedCircle;
  getCircleByCode(code: string): TrustedCircle | null;
}

/**
 * In-memory implementation of the CirclesRepository.
 * It pre-populates a demo circle for the user `user-demo-1` when instantiated without arguments.
 */
export class InMemoryCirclesRepository implements CirclesRepository {
  private readonly circles = new Map<string, TrustedCircle>();
  private static nextId = 1;

  constructor(initial?: TrustedCircle[]) {
    if (initial && initial.length) {
      for (const c of initial) this.circles.set(c.id, { ...c });
    } else {
      // Default demo data
      const demo: TrustedCircle = {
        id: `circle-${InMemoryCirclesRepository.nextId++}`,
        ownerId: 'user-demo-1',
        name: 'Partner',
        inviteCode: this.generateInviteCode(),
        createdAt: new Date().toISOString(),
        memberCount: 2,
      };
      this.circles.set(demo.id, demo);
    }
  }

  listCircles(): TrustedCircle[] {
    return Array.from(this.circles.values());
  }

  createCircle(ownerId: string, name: string): TrustedCircle {
    const id = `circle-${InMemoryCirclesRepository.nextId++}`;
    const circle: TrustedCircle = {
      id,
      ownerId,
      name,
      inviteCode: this.generateInviteCode(),
      createdAt: new Date().toISOString(),
      memberCount: 1,
    };
    this.circles.set(id, circle);
    return { ...circle };
  }

  getCircleByCode(code: string): TrustedCircle | null {
    for (const c of this.circles.values()) {
      if (c.inviteCode === code) return { ...c };
    }
    return null;
  }

  private generateInviteCode(): string {
    const prefix = 'CERC';
    const cleanPrefix = prefix.replace(/[^a-zA-Z0-9]/g, '')
      .toUpperCase()
      .slice(0, 4)
      .padEnd(4, 'X');
    const randomDigits = Math.floor(100 + Math.random() * 900);
    return `${cleanPrefix}-${randomDigits}`;
  }
}
