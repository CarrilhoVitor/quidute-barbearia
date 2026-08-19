import { bootstrapApplication } from '@angular/platform-browser';
import { managementConfig } from './management.config';
import { ManagementApp } from './management.app';

bootstrapApplication(ManagementApp, managementConfig).catch((error) => console.error(error));
