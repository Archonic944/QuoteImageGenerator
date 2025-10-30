export default function Home() {
  return (
    <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Quote Image Generator</h1>

      <p>Generate beautiful quote images dynamically via URL!</p>

      <h2>How to use:</h2>
      <p>Format your URL like this:</p>
      <code style={{ display: 'block', background: '#f5f5f5', padding: '12px', borderRadius: '4px', margin: '12px 0' }}>
        /Your quote here - Author Name.jpg
      </code>

      <h3>Examples:</h3>
      <ul>
        <li>
          <a href="/Every dog has its day - Arnold Mueller.jpg" target="_blank">
            /Every dog has its day - Arnold Mueller.jpg
          </a>
        </li>
        <li>
          <a href="/The only way to do great work is to love what you do - Steve Jobs.jpg?theme=Theme1" target="_blank">
            /The only way to do great work is to love what you do - Steve Jobs.jpg?theme=Theme1
          </a>
        </li>
        <li>
          <a href="/Be_yourself;_everyone_else_is_already_taken_-_Oscar_Wilde.jpg" target="_blank">
            /Be_yourself;_everyone_else_is_already_taken_-_Oscar_Wilde.jpg
          </a>
        </li>
      </ul>

      <h3>URL Format:</h3>
      <ul>
        <li>Everything before the space-dash-space ( - ) is the quote</li>
        <li>Everything after the dash is the author</li>
        <li>End with .jpg</li>
        <li>Use real spaces **or** underscores in place of spaces</li>
        <li>Optional: Add <code>?theme=ThemeName</code> to use a specific theme</li>
      </ul>
    </div>
  );
}
