import arcjet, { shield, detectBot, slidingWindow } from "@arcjet/node";

import { ENV } from "./env.js";
// En prod: on bloque (LIVE). En dev/test: on ne bloque pas (DRY_RUN).
const mode = ENV.NODE_ENV === "production" ? "LIVE" : "DRY_RUN";
//remettre live après
const aj = arcjet({
  key: ENV.ARCJET_KEY,
  rules: [
    //ARRAY FROM DIFFERENT FUNCTION CALLS
    // Shield protects your app from common attacks e.g. SQL injection
    shield({ mode }),
    // Create a bot detection rule
    detectBot({ //BLOCK REQUEST with live
      mode, // Blocks requests. Use "DRY_RUN" to log only
      // Block all bots except the following
      allow: [ //ignore to block :
        "CATEGORY:SEARCH_ENGINE", // Google, Bing, etc
        // Uncomment to allow these other common bot categories
        // See the full list at https://arcjet.com/bot-list
        //"CATEGORY:MONITOR", // Uptime monitoring services
        //"CATEGORY:PREVIEW", // Link previews e.g. Slack, Discord
      ],
    }),
    // Create a token bucket rate limit. Other algorithms are supported.
    slidingWindow({ //object 
      mode, // Blocks requests. Use "DRY_RUN" to log only
      max: 100, //MAXIMUM RESQUEST 100 TEST ICI 5
      interval: 60, // per minute 
    }),
  ],
});

export default aj;