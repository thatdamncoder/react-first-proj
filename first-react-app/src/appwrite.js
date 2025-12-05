import {Client, Databases, Query, ID} from "appwrite";

const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID;
const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const COLLECTIONS_ID = import.meta.env.VITE_APPWRITE_COLLECTIONS_ID;

const client = new Client()
.setEndpoint("https://cloud.appwrite.io/v1")
.setProject(PROJECT_ID);

const database = new Databases(client);

export const updateSearchCount = async (searchTerm, movie) => {
    //check if is already present in the database
    try {
        const result = await database.listDocuments(DATABASE_ID, COLLECTIONS_ID, [
            Query.equal('searchTerm', searchTerm)
        ]);

        if (result.documents.length > 0){
            const doc = result.documents[0]; //first row

            await database.updateDocument(DATABASE_ID, COLLECTIONS_ID, doc.$id, {
                count: doc.count + 1,
            });
        } else {
            console.log("Creating new document");
            await database.createDocument(DATABASE_ID, COLLECTIONS_ID, ID.unique(), {
                searchTerm: searchTerm,
                count: 1,
                movie_id: movie.id,
                poster_url: `https://image.tmdb.org/t/p/w500${movie.poster_path}`
            });
        }

    } catch (err) {
        console.error("ERROR OCCURED WHILE ACCESSING DATABASE : " + err);
    }




}

export const getTrendingMovies = async () => {
    try {
        const result = await database.listDocuments(DATABASE_ID, COLLECTIONS_ID, [
            Query.limit(5),
            Query.orderDesc('count')
        ]); 
        return result.documents;
    } catch (err) {
        console.error("ERROR OCCURED WHILE FETCHING TRENDING MOVIES\n" + err);
    }
}
