import { Injectable } from '@angular/core';

export interface WeeklyMovement {
  label: string;
  value: number;
  previousValue: number;
}

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  // Contrato isolado para os dados administrativos futuros.
  getWeeklyMovement(): readonly WeeklyMovement[] {
    return [
      { label: 'Seg', value: 16, previousValue: 14 },
      { label: 'Ter', value: 20, previousValue: 18 },
      { label: 'Qua', value: 18, previousValue: 17 },
      { label: 'Qui', value: 24, previousValue: 20 },
      { label: 'Sex', value: 22, previousValue: 21 },
      { label: 'Sáb', value: 31, previousValue: 26 },
      { label: 'Dom', value: 17, previousValue: 15 },
    ];
  }
}
