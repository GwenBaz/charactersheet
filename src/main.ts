import { bootstrapApplication } from "@angular/platform-browser";
import { Home } from "./app/pages/home/home";
import { appConfig } from "./app/app.config";

bootstrapApplication(Home, appConfig).catch((err) =>
  console.error(err),
);
