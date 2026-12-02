const fs = require('fs');
const path = require('path');

const files = [
  'src/App.jsx',
  'src/components/Header.jsx',
  'src/components/Footer.jsx',
  'src/pages/Home.jsx',
  'src/pages/Kits.jsx',
  'src/pages/KitProduct.jsx',
  'src/pages/Checkout.jsx',
  'src/pages/Cart.jsx',
  'src/pages/WhyEucrasia.jsx',
  'src/pages/OrderHistory.jsx',
  'src/pages/Blogs.jsx',
  'src/pages/About.jsx'
];

files.forEach(f => {
  const filePath = path.join(__dirname, f);
  if (fs.existsSync(filePath)) {
    let text = fs.readFileSync(filePath, 'utf8');
    
    // Exact route definition
    text = text.replace(/path="\/kits"/g, 'path="/store"');
    text = text.replace(/path="\/kits\/:/g, 'path="/product/:');
    
    // React Router basic literal Links
    text = text.replace(/to="\/kits"/g, 'to="/store"');
    
    // React Router object literal links (e.g. Header.jsx, Home.jsx arrays)
    text = text.replace(/to: "\/kits"/g, 'to: "/store"');

    // React Router template string Links
    text = text.replace(/to=\{\`\/kits\/\$\{/g, 'to={`/product/${');

    // Vanilla string templates (Schema JSON in Home.jsx)
    text = text.replace(/\}\/kits\/\$\{/g, '}/product/${');

    fs.writeFileSync(filePath, text);
    console.log(`Updated slugs in ${f}`);
  }
});
console.log('All configured routes perfectly updated!');
