import { cp, mkdir, rm } from 'node:fs/promises';

const clientOutput = 'dist/quidute-cliente/browser';
const managementOutput = 'dist/quidute-gestao/browser';
const managementDestination = `${clientOutput}/gestao`;

await rm(managementDestination, { recursive: true, force: true });
await mkdir(managementDestination, { recursive: true });
await cp(managementOutput, managementDestination, { recursive: true });
