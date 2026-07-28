import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { BarberService } from '../../core/models/service.model';
import { formatCurrency } from '../../core/utils/currency';
import { ServiceCatalogService } from './service-catalog.service';

@Component({
  selector: 'app-home-page',
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './home.page.html',
})
export class HomePage {
  private readonly router = inject(Router);
  private readonly catalog = inject(ServiceCatalogService);

  readonly services = this.catalog.getServices();
  readonly currency = formatCurrency;

  startBooking(service?: BarberService): void {
    void this.router.navigate(['/agendar'], {
      queryParams: service ? { servico: service.id } : undefined,
    });
  }
}
