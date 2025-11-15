import { bootstrapApplication } from '@angular/platform-browser';
import { importProvidersFrom } from '@angular/core';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { AppConfigService } from './app/app-config.service';
import { APP_INITIALIZER } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import * as echarts from 'echarts/core';
import { provideEchartsCore } from 'ngx-echarts';
import { NgxEchartsModule } from 'ngx-echarts';
import { FunnelChart } from 'echarts/charts';


import { LineChart } from 'echarts/charts';
import {
  
  GridComponent,
  TooltipComponent,
  TitleComponent,
  LegendComponent,
   ToolboxComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
echarts.use([
    FunnelChart,  
  LineChart,
  GridComponent,
  TooltipComponent,
  TitleComponent,
  LegendComponent,
   ToolboxComponent,

  CanvasRenderer,
]);

export function initConfig(config: AppConfigService) {
  return () => config.loadConfig();
}

bootstrapApplication(App, {
  providers: [
    provideHttpClient(),
    importProvidersFrom(
      NgxEchartsModule.forRoot({ echarts }) // ✅ Use this instead of 'imports'
    ),
    AppConfigService,
    {
      provide: APP_INITIALIZER,
      useFactory: initConfig,
      deps: [AppConfigService],
      multi: true
    },
    ...appConfig.providers // keep your existing providers
  ]
})
  .catch(err => console.error(err));
