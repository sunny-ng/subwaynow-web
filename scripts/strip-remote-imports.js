// Webpack loader: drops @import rules for remote stylesheets. Semantic UI imports
// Lato this way, which blocks rendering on a request that is only discovered once
// the CSS has been downloaded. index.html loads the font without blocking instead.
module.exports = (source) => source.replace(/@import\s+url\(\s*["']?https?:[^)]*\)[^;]*;/g, '');
