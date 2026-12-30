const {readFileSync} = require('node:fs');
const path = require('node:path');
const template = require('lodash/template');
const {assetLookup} = require('./static-pages.mjs');

// Render only ROOM's checked-in templates. Read entry files after splitChunks
// so each page loads its own runtime, styles and scripts in dependency order.
module.exports = function sitePages({entrancePages, sections}) {
  const name = 'RoomSitePages';
  return {
    apply(compiler) {
      const {Compilation, sources, html} = compiler.webpack;
      compiler.hooks.thisCompilation.tap(name, (compilation) => {
        compilation.hooks.processAssets.tapPromise(
          {name, stage: Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_INLINE},
          async () => {
            function read(file) {
              const source = path.resolve(compiler.context, 'src', file);
              compilation.fileDependencies.add(source);
              return readFileSync(source, 'utf8');
            }
            async function emit(filename, entry, document) {
              const tags = ['<link rel="icon" href="/favicon.png">'];
              for (const file of compilation.entrypoints.get(entry).getFiles()) {
                if (file.endsWith('.js')) tags.push(`<script defer src="/${file}"></script>`);
                if (file.endsWith('.css')) tags.push(`<link href="/${file}" rel="stylesheet">`);
              }
              let code = document.replace('</head>', () => tags.join('') + '</head>');
              if (compiler.options.mode === 'production') {
                const result = await html.htmlMinify({[filename]: code});
                if (result.errors?.length) throw Error(result.errors.join('\n'));
                code = result.code;
              }
              compilation.emitAsset(filename, new sources.RawSource(code));
            }
            const asset = assetLookup(
              compilation
                .getAssets()
                .filter((a) => a.name.startsWith('assets/'))
                .map((a) => path.basename(a.name)),
            );
            const render = template(read('entrance.html'));
            const collective = JSON.parse(read('content/collective.json'));
            const soundArt = JSON.parse(read('content/bruh-art.json'));
            for (const page of [null, ...entrancePages]) {
              const filename = page ? page.path.slice(1) + 'index.html' : 'mixes/index.html';
              await emit(filename, 'main', render({page, sections, asset, collective, soundArt}));
            }
            await emit('labs/index.html', 'labs', read('labs/index.html'));
            await emit('takes/index.html', 'takes', read('experiences/takes/index.html'));
          },
        );
      });
    },
  };
};
