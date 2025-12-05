import React, { useEffect } from 'react';
import Search from './components/Search.jsx'
import Spinner from './components/Spinner.jsx'
import MovieCard from './components/MovieCard.jsx';
import { useState } from 'react';
import { useDebounce } from 'react-use';
import { getTrendingMovies, updateSearchCount } from './appwrite.js';


const API_BASE_URL = 'https://api.themoviedb.org/3';

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

const API_OPTIONS = {
  method : "GET",
  headers: {
    accept: 'application/json',
    Authorization : `Bearer ${API_KEY}`
}}

const App = () => { 
  const [searchTerm, setSearchTerm] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [movieList, setMovieList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [debounceSearchTerm, setDebounceSearchTerm] = useState("");
  const [trendingList, setTrendingList] = useState([]);

  useDebounce( () => setDebounceSearchTerm(searchTerm), 500,
    [searchTerm]
  );

  const fetchMovies = async (query) => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const endpoint = query
      ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}&adult=false`
      : `${API_BASE_URL}/discover/movie?sort_by=popularity.desc&adult=false`;
      const response = await fetch(endpoint, API_OPTIONS);
      
      if (!response.ok) {
        throw new error("Error: failed to fetch movies");
      }
      const data = await response.json();
      
      if (data.Response === "False") {  {/* TMDB does not return data.Response*/}
        setErrorMessage(data.Error || "Failed to fetch movies");
        setMovieList([]);
        return;
      }
      
      setMovieList(data.results || []);

      if (query && data.results.length > 0) {
        await updateSearchCount(query, data.results[0]);
      }
    
    } catch (error) {
      setErrorMessage("Error occured, please try again later");
    } finally {
      setIsLoading(false);
    }
  } 

  const fetchTrendingMovies = async () => {
    try {
      const trendingMovies = await getTrendingMovies();
      // console.log(trendingMovies);
      setTrendingList(trendingMovies);
    } catch (err) {
      console.error("ERROR OCCURED WHILE FETCHING TRENDING MOVIES");
    }
  }

  useEffect( () => {
    fetchMovies(debounceSearchTerm);
  }, [debounceSearchTerm]);

  useEffect( () => {
    fetchTrendingMovies();
  }, []);

  return (
    <main>
      <div className="pattern"/>

      <div className="wrapper">
        <header>
          <img src="./hero.png" alt="Hero Image" />
          <h1>Find <span className="text-gradient">Movies</span> You'll Enjoy Without the Hassle</h1>
          <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm}/>
        </header>

        {trendingList.length > 0 && (
          <section className="trending">
            <h2>Trending Movies</h2>

            <ul>
              {
                trendingList.map( (movie, index) => (
                  <li key={index}>
                    <p>{index + 1}</p>
                    <img src={movie.poster_url} alt="a movie" />
                  </li>
                 ))
              }
            </ul>
          </section>
        )}
        <section className="all-movies">
          <h2 className="mt-[40px]">All Movies</h2>

          {isLoading ? (
            <Spinner />
          ): errorMessage ? (
            <p className="text-red-500">{errorMessage}</p>
          ): movieList.length !== 0 ? (
            <ul> 
              {
                movieList.map( (movie, index) => (             
                  <MovieCard key={movie.id} movie={movie}/>
                ))
              }
            </ul>
          ): (
            <h3 className="text-white">No movies found.</h3>
          )}   
        </section>
      </div>
    
    </main>
  )
}

export default App