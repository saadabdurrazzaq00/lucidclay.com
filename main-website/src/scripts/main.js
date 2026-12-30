import { initNav } from './nav.js';
import { initOpening } from './opening.js';
import { initEditorial } from './editorial.js';
import { initPortal } from './portal.js';
import { initCRM } from './crm.js';
import { initReader } from './reader.js';
import { initAnalytics } from './analytics.js';
import { initClients } from './clients-showcase.js';
import { initBrief } from './brief.js';
import { initShowcase } from './showcase.js';
import { initGuide } from './guide-spotlight.js';
import { initProcess } from './process.js';
import { initCompany } from './company.js';
import { initValues } from './values.js';
import { initFAQ } from './faq.js';


for (const init of [

  initNav,
  initOpening,
  initEditorial,
  initPortal,
  initCRM,
  initReader,
  initAnalytics,
  initClients,
  initBrief,
  initShowcase,
  initGuide,
  initProcess,
  initCompany,
  initValues,
  initFAQ

]) {

  try {

    init();

  } catch (error) {

    console.error(
      `${init.name} failed`,
      error
    );

  }

}