import { AuthButtons } from './components/AuthButtons';

function App() {
    return (
        <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1>Web Shop</h1>
                <AuthButtons />
            </header>
        </div>
    );
}

export default App;