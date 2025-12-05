import React from 'react';

const MovieCard = ({movie}) => {
    return (
        <div className="movie-card">
            <img src={
                    movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : "./no-movie.png" }
                alt="poster image for movie" 
            />
            <div className="mt-4">
             <h3>{movie.title}</h3>
            </div>
            <div className="content">
                <div className="rating">
                    <img src="./star.svg" alt="star image" />
                    <p>{movie.vote_average.toFixed(1)}</p>
                </div>

                <span>•</span>
                <div className="lang">
                    <p>{movie.original_language}</p>
                </div>
                <span>•</span>
                <div className="year">
                    <p>{movie.release_date.split("-")[0]}</p>
                </div>
            </div>
        </div>
    );

}

export default MovieCard;