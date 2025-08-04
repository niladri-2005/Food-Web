import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [restaurants, setRestaurants] = useState([]);
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [timeFilter, setTimeFilter] = useState('all');
  const [currentView, setCurrentView] = useState('home');
  const [activeOffer, setActiveOffer] = useState(null);
  const [userLocation, setUserLocation] = useState('New York');
  const [orderProgress, setOrderProgress] = useState(0);
  const [recommendedItems, setRecommendedItems] = useState([]);

  // Mock data for restaurants and menu items
  useEffect(() => {
    const mockRestaurants = [
      {
        id: 1,
        name: "Urban Bistro",
        cuisine: "Modern American",
        deliveryTime: "25-35 min",
        rating: 4.7,
        image: "https://placehold.co/600x400/EFEFEF/31343C?text=Urban+Bistro",
        offers: [
          { code: "URBAN20", description: "20% off first order", active: true },
          { code: "WEEKEND15", description: "15% off weekend orders", active: true }
        ],
        menu: [
          { id: 101, name: "Avocado Toast", price: 12.99, category: "Breakfast", popular: true },
          { id: 102, name: "Quinoa Bowl", price: 14.99, category: "Healthy", popular: true }
        ],
        openNow: true
      },
      {
        id: 2,
        name: "Sapporo Sushi",
        cuisine: "Japanese",
        deliveryTime: "30-45 min",
        rating: 4.8,
        image: "https://placehold.co/600x400/EFEFEF/31343C?text=Sapporo+Sushi",
        offers: [
          { code: "SUSHI10", description: "10% off all sushi orders", active: true }
        ],
        menu: [
          { id: 201, name: "Dragon Roll", price: 18.99, category: "Sushi", popular: true },
          { id: 202, name: "Edamame", price: 5.99, category: "Appetizer" }
        ],
        openNow: true
      },
      // More restaurants...
    ];

    setRestaurants(mockRestaurants);
    setRecommendedItems([
      { id: 101, name: "Avocado Toast", restaurant: "Urban Bistro", price: 12.99 },
      { id: 301, name: "Margherita Pizza", restaurant: "La Pizzeria", price: 14.99 }
    ]);

    // Simulate user location detection
    navigator.geolocation?.getCurrentPosition(
      () => setUserLocation('Near You'),
      () => console.log("Location access denied")
    );
  }, []);

  // Simulate order progress
  useEffect(() => {
    if (orderProgress > 0 && orderProgress < 100) {
      const timer = setTimeout(() => {
        setOrderProgress(prev => Math.min(prev + 10, 100));
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [orderProgress]);

  const addToCart = (item, restaurant) => {
    setCart([...cart, {
      ...item,
      restaurantName: restaurant.name,
      restaurantId: restaurant.id
    }]);
  };

  const removeFromCart = (index) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
  };

  const applyOffer = (offerCode) => {
    setActiveOffer(offerCode);
    alert(`Offer ${offerCode} applied!`);
  };

  const placeOrder = () => {
    setOrderProgress(20);
    setTimeout(() => {
      alert('Your order has been placed!');
      setCart([]);
    }, 10000);
  };

  const filteredRestaurants = restaurants.filter(restaurant => {
    const matchesSearch = restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         restaurant.cuisine.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTime = timeFilter === 'all' || 
                       (timeFilter === 'open' && restaurant.openNow);
    return matchesSearch && matchesTime;
  });

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1 onClick={() => setCurrentView('home')}>FoodExpress</h1>
          <div className="search-bar">
            <input
              type="text"
              placeholder="Search restaurants or cuisines..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button className="search-button">🔍</button>
          </div>
          <div className="header-actions">
            <button className="header-button" onClick={() => setCurrentView('profile')}>Your Profile</button>
            <button className="cart-button" onClick={() => setCurrentView('cart')}>
              🛒 Cart ({cart.length})
            </button>
          </div>
        </div>
      </header>

      {currentView === 'home' && (
        <main className="main-content">
          <section className="offers-section">
            <h2>Today's Special Offers</h2>
            <div className="offers-grid">
              {restaurants.flatMap(r => r.offers).filter(o => o.active).slice(0, 4).map((offer, index) => (
                <div key={index} className="offer-card">
                  <h3>FLAT {offer.code.replace(/\D/g, '')}% OFF</h3>
                  <p>{offer.description}</p>
                  <button onClick={() => applyOffer(offer.code)}>APPLY</button>
                </div>
              ))}
            </div>
          </section>

          <div className="filter-bar">
            <button 
              className={timeFilter === 'all' ? 'active' : ''}
              onClick={() => setTimeFilter('all')}
            >
              All Restaurants
            </button>
            <button 
              className={timeFilter === 'open' ? 'active' : ''}
              onClick={() => setTimeFilter('open')}
            >
              Open Now
            </button>
            <button 
              className={timeFilter === 'fast' ? 'active' : ''}
              onClick={() => setTimeFilter('fast')}
            >
              Fast Delivery
            </button>
            <button 
              className={timeFilter === 'rated' ? 'active' : ''}
              onClick={() => setTimeFilter('rated')}
            >
              Top Rated
            </button>
          </div>

          <section className="personalized-section">
            <h2>Recommended For You</h2>
            <div className="recommended-items">
              {recommendedItems.map((item, index) => (
                <div key={index} className="recommended-card">
                  <img src="https://placehold.co/150/EFEFEF/31343C?text=Food" alt={item.name} />
                  <h3>{item.name}</h3>
                  <p>{item.restaurant}</p>
                  <span>${item.price.toFixed(2)}</span>
                  <button onClick={() => {
                    const restaurant = restaurants.find(r => r.name === item.restaurant);
                    addToCart(item, restaurant);
                  }}>Add</button>
                </div>
              ))}
            </div>
          </section>

          <section className="restaurant-section">
            <h2>Restaurants Near {userLocation}</h2>
            <div className="restaurant-grid">
              {filteredRestaurants.map(restaurant => (
                <div key={restaurant.id} className="restaurant-card">
                  <img src={restaurant.image} alt={restaurant.name} />
                  <div className="restaurant-info">
                    <h3>{restaurant.name}</h3>
                    <p>{restaurant.cuisine}</p>
                    <div className="restaurant-meta">
                      <span className="rating">⭐ {restaurant.rating}</span>
                      <span>{restaurant.deliveryTime}</span>
                      {restaurant.openNow ? (
                        <span className="open-now">Open Now</span>
                      ) : (
                        <span className="closed">Closed</span>
                      )}
                    </div>
                  </div>
                  <div className="restaurant-offers">
                    {restaurant.offers.map((offer, i) => (
                      <span key={i} className="offer-tag">{offer.description}</span>
                    ))}
                  </div>
                  <button 
                    className="view-menu-button"
                    onClick={() => setCurrentView(`menu-${restaurant.id}`)}
                  >
                    View Menu
                  </button>
                </div>
              ))}
            </div>
          </section>
        </main>
      )}

      {currentView.startsWith('menu-') && (
        <div className="menu-view">
          {(() => {
            const restaurantId = parseInt(currentView.split('-')[1]);
            const restaurant = restaurants.find(r => r.id === restaurantId);
            return (
              <>
                <button className="back-button" onClick={() => setCurrentView('home')}>← Back to Restaurants</button>
                <div className="restaurant-header">
                  <img src={restaurant.image} alt={restaurant.name} />
                  <div className="restaurant-details">
                    <h2>{restaurant.name}</h2>
                    <p>{restaurant.cuisine}</p>
                    <div className="restaurant-meta">
                      <span className="rating">⭐ {restaurant.rating}</span>
                      <span>{restaurant.deliveryTime}</span>
                    </div>
                  </div>
                </div>
                <div className="menu-sections">
                  <h3>Menu</h3>
                  {restaurant.menu.map(item => (
                    <div key={item.id} className="menu-item">
                      <div className="item-details">
                        <h4>{item.name} {item.popular && <span className="popular-tag">🔥 Popular</span>}</h4>
                        <p>{item.category}</p>
                      </div>
                      <div className="item-actions">
                        <span className="price">${item.price.toFixed(2)}</span>
                        <button onClick={() => addToCart(item, restaurant)}>Add</button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            );
          })()}
        </div>
      )}

      {currentView === 'cart' && (
        <div className="cart-view">
          <button className="back-button" onClick={() => setCurrentView('home')}>← Back to Restaurants</button>
          <h2>Your Cart ({cart.length} items)</h2>
          
          {orderProgress > 0 ? (
            <div className="order-progress">
              <h3>Your order is being processed</h3>
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${orderProgress}%` }}
                ></div>
              </div>
              <div className="progress-steps">
                <span className={orderProgress >= 20 ? 'active' : ''}>Order Confirmed</span>
                <span className={orderProgress >= 50 ? 'active' : ''}>Preparing</span>
                <span className={orderProgress >= 80 ? 'active' : ''}>On the Way</span>
                <span className={orderProgress >= 100 ? 'active' : ''}>Delivered</span>
              </div>
            </div>
          ) : (
            <>
              {cart.length === 0 ? (
                <p className="empty-cart">Your cart is empty</p>
              ) : (
                <>
                  <div className="cart-items">
                    {cart.map((item, index) => (
                      <div key={index} className="cart-item">
                        <div className="item-info">
                          <h4>{item.name}</h4>
                          <p>{item.restaurantName}</p>
                        </div>
                        <div className="item-actions">
                          <span className="price">${item.price.toFixed(2)}</span>
                          <button onClick={() => removeFromCart(index)}>Remove</button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="cart-summary">
                    <h3>Order Summary</h3>
                    <div className="summary-row">
                      <span>Subtotal</span>
                      <span>${cart.reduce((sum, item) => sum + item.price, 0).toFixed(2)}</span>
                    </div>
                    {activeOffer && (
                      <div className="summary-row">
                        <span>Discount ({activeOffer})</span>
                        <span className="discount">-${(cart.reduce((sum, item) => sum + item.price, 0) * 0.2).toFixed(2)}</span>
                      </div>
                    )}
                    <div className="summary-row">
                      <span>Delivery Fee</span>
                      <span>$2.99</span>
                    </div>
                    <div className="summary-row total">
                      <span>Total</span>
                      <span>
                        ${(cart.reduce((sum, item) => sum + item.price, 0) + 2.99 - 
                          (activeOffer ? cart.reduce((sum, item) => sum + item.price, 0) * 0.2 : 0)).toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <button className="checkout-button" onClick={placeOrder}>
                    Proceed to Checkout
                  </button>
                </>
              )}
            </>
          )}
        </div>
      )}

      {currentView === 'profile' && (
        <div className="profile-view">
          <button className="back-button" onClick={() => setCurrentView('home')}>← Back to Home</button>
          <h2>Your Profile</h2>
          <div className="profile-details">
            <img src="https://placehold.co/150/EFEFEF/31343C?text=User" alt="User Profile" />
            <div className="profile-info">
              <h3>John Doe</h3>
              <p>john.doe@example.com</p>
              <div className="profile-stats">
                <div className="stat">
                  <span className="stat-value">42</span>
                  <span className="stat-label">Orders</span>
                </div>
                <div className="stat">
                  <span className="stat-value">1280</span>
                  <span className="stat-label">Loyalty Points</span>
                </div>
              </div>
            </div>
          </div>
          <div className="order-history">
            <h3>Recent Orders</h3>
            <div className="order-cards">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="order-card">
                  <img src="https://placehold.co/100/EFEFEF/31343C?text=Dish" alt="Ordered Meal" />
                  <div className="order-info">
                    <h4>Order #{12345 + i}</h4>
                    <p>Urban Bistro • {new Date(Date.now() - i * 86400000).toLocaleDateString()}</p>
                    <span className="order-status">Delivered</span>
                  </div>
                </div>
              ))}
            </div>
            <button className="view-all-button">View All Orders</button>
          </div>
        </div>
      )}

      <footer className="app-footer">
        <div className="footer-content">
          <div className="footer-section">
            <h3>FoodExpress</h3>
            <p>The fastest way to get your favorite food delivered</p>
          </div>
          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li onClick={() => setCurrentView('home')}>Home</li>
              <li>Restaurants</li>
              <li onClick={() => setCurrentView('profile')}>My Account</li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Contact</h4>
            <p>support@foodexpress.com</p>
            <p>+1 (555) 123-4567</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2023 FoodExpress. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
