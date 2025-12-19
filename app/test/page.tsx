// app/test/page.tsx

'use client'

export default function TestPage() {
  return (
    <html>
      <head>
        <title>CSS Test</title>
      </head>
      <body style={{ margin: 0, padding: 20, fontFamily: 'sans-serif' }}>
        <h1>CSS Diagnostic Test</h1>
        
        {/* Test 1: Inline styles (should always work) */}
        <div style={{ 
          padding: 16, 
          backgroundColor: 'red', 
          color: 'white', 
          marginBottom: 20 
        }}>
          Test 1: Inline CSS (should work)
        </div>
        
        {/* Test 2: Plain CSS classes */}
        <div className="test-class" style={{ marginBottom: 20 }}>
          <style jsx>{`
            .test-class {
              padding: 16px;
              background-color: blue;
              color: white;
              border-radius: 8px;
            }
          `}</style>
          Test 2: Plain CSS (should work)
        </div>
        
        {/* Test 3: Tailwind classes */}
        <div className="p-4 bg-green-500 text-white rounded mb-4">
          Test 3: Tailwind Basic (green)
        </div>
        
        {/* Test 4: Complex Tailwind */}
        <div className="p-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg shadow-lg">
          Test 4: Tailwind Gradient
        </div>
        
        {/* Test 5: Check if CSS is loaded */}
        <div id="css-check" style={{ marginTop: 20, padding: 10, border: '1px solid #ccc' }}>
          <h3>CSS Status:</h3>
          <div id="status">Checking...</div>
        </div>
        
        <script dangerouslySetInnerHTML={{
          __html: `
            // Check if Tailwind is loaded
            const checkTailwind = () => {
              const testEl = document.createElement('div');
              testEl.className = 'hidden';
              document.body.appendChild(testEl);
              const hasHidden = getComputedStyle(testEl).display === 'none';
              document.body.removeChild(testEl);
              
              // Check specific classes
              const statusEl = document.getElementById('status');
              statusEl.innerHTML = \`
                <div>Tailwind 'hidden' class: \${hasHidden ? '✅ Working' : '❌ Not working'}</div>
                <div>All CSS loaded: \${document.styleSheets.length > 0 ? '✅ Yes' : '❌ No'}</div>
                <div>Style sheets: \${document.styleSheets.length}</div>
              \`;
            }
            
            setTimeout(checkTailwind, 100);
          `
        }} />
      </body>
    </html>
  );
}