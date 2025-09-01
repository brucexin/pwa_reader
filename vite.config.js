// vite.config.js
import { defineConfig } from "vite"
import fs from "fs"
import { viteStaticCopy } from 'vite-plugin-static-copy';

// import {esModuleLoader} from 'es-module-lexer';

export default defineConfig({
	// plugins: [mkcert()],
	esModuleLoader: {
    enabled: true,
  },
  plugins: [
    {
      name: 'mime-fix',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          console.log('VITE Request URL:', req.url);
          if (req.url?.endsWith('.mjs')) {
            console.log('Setting MIME type for .mjs file:', req.url);
            // Override the writeHead method to ensure our MIME type is used
            const originalWriteHead = res.writeHead;
            res.writeHead = function(statusCode, statusMessage, headers) {
              if (typeof statusMessage === 'object') {
                headers = statusMessage;
                statusMessage = undefined;
              }
              headers = headers || {};
              headers['Content-Type'] = 'application/javascript';
              return originalWriteHead.call(this, statusCode, statusMessage, headers);
            };
          }
          next();
        });
      }
    },
    viteStaticCopy({
      targets: [
        {
          src: 'mobile-viewer',
          dest: ''
        }
      ]
    })
  ],
  server: {
		allowedHosts: true,
		https: {
			key: fs.readFileSync('./.certs/privkey.pem'),
			cert: fs.readFileSync('./.certs/fullchain.pem')
		},
		host: '0.0.0.0',
	},
	resolve: {
		alias: {
			'@': '/Users/bx/sources/pwa_reader/node_modules'
		},
		extensions: ['.js', '.ts', '.json', '.mjs', '.cjs'	, '.jsx', '.tsx']
	},
	optimizeDeps: {
		exclude: ['pdfjs-dist']
	},
	build: {
		rollupOptions: {
			output: {
				format: 'es'
			}
		}
	},

})