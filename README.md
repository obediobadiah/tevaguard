# TevaGuard - Environmental Monitoring Platform

TevaGuard is an ecosystem monitoring platform designed to detect, track, and respond to environmental threats such as deforestation, fires, pollution, and poaching. The platform combines satellite data, community reports, and field observations to provide real-time alerts and insights for conservation efforts.

## Backend Setup

The TevaGuard backend is built using FastAPI and SQLAlchemy with a PostgreSQL database.

### Prerequisites

- Python 3.8+
- PostgreSQL (optional, SQLite is used by default for development)
- Virtual environment (recommended)

### Installation

1. Clone the repository:
   ```
   git clone https://github.com/yourusername/tevaguard.git
   cd tevaguard
   ```

2. Create a virtual environment and activate it:
   ```
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install the required dependencies:
   ```
   pip install -r requirements.txt
   ```

4. Create a `.env` file in the root directory with the following variables:
   ```
   DATABASE_URL=sqlite:///./tevaguard.db  # Change to PostgreSQL URL for production
   SECRET_KEY=your_secret_key_here  # Generate a secure random key
   ```

### Running the Application

1. Start the server:
   ```
   python main.py
   ```

2. The API will be available at http://localhost:8000
3. API documentation is available at http://localhost:8000/docs

### Building the Frontend

The frontend is built using React and should be compiled to static files for production:

1. Navigate to the frontend directory:
   ```
   cd frontend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Build the frontend:
   ```
   npm run build
   ```

4. The build output will be placed in the `static` directory of the backend, ready to be served.

## API Endpoints

The TevaGuard API includes the following main endpoints:

- **Authentication**: `/api/auth/token` and `/api/auth/register`
- **Alerts**: `/api/alerts` - CRUD operations for environmental alerts
- **Protected Areas**: `/api/protected-areas` - Information about conservation areas

For detailed API documentation, please visit the `/docs` endpoint when the server is running.

## Database Migration

We use Alembic for database migrations:

1. Initialize migrations (first time only):
   ```
   alembic init migrations
   ```

2. Create a new migration:
   ```
   alembic revision --autogenerate -m "description of changes"
   ```

3. Apply migrations:
   ```
   alembic upgrade head
   ```

## License

[MIT License](LICENSE)

## Contact

For questions or support, please contact [your-email@example.com](mailto:your-email@example.com). 