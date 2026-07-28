import { Injectable } from '@angular/core';

export interface WeeklyMovement {
  label: string;
  value: number;
}

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  // Contrato isolado para os dados administrativos futuros.
  getWeeklyMovement(): readonly WeeklyMovement[] {
    return [
      { label: 'Seg', value: 52 },
      { label: 'Ter', value: 78 },
      { label: 'Qua', value: 64 },
      { label: 'Qui', value: 91 },
      { label: 'Sex', value: 84 },
      { label: 'Sáb', value: 100 },
      { label: 'Dom', value: 70 },
    ];
  }
}
