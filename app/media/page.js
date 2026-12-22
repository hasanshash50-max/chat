import './page.css'
export default function()
{
    return(
        <div className="parent">
           <div className="nav">
                <h2>My Website</h2>
                <ul>
                   <li><a href="#">Home</a></li>
                   <li><a href="#">About</a></li>
                   <li><a href="#">Contact</a></li>
                </ul>
           </div>
           <div className="web">
                <h3>Welcome to css</h3>
                <div className="card">
                    <span id="card">Card1</span>
                    <span id="card">Card2</span>
                    <span id="card">Card3</span>
                </div>
           </div>
        </div>
    )
}