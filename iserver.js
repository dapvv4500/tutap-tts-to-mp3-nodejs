// server.js
const express    = require('express');
const bodyParser = require('body-parser'); // Middleware for parsing request bodies
const cors       = require('cors'); // Middleware to allow cross-origin requests

var lang = 'vi';
var gtts = require('./node-gtts/index')(lang, true);

const app = express();
const port = 56237;
var fname=''; 
var chunk;

// Middleware setup
app.use(cors()); // Allow requests from the client page
app.use(bodyParser.json()); // Use body-parser to parse JSON request bodies

// Define the route to receive the data
app.post('/text-mp3', async (req, res) => {
    // The innerText is sent in the request body as a JSON object
    let   isError    = false;
    const clientText = req.body.text;
    lang    = req.body.lang;
    fname   = req.body.fname;
    chunk   = req.body.chunk;
    
    if ( !clientText || !fname ) {
        return res.status(400).send({ message: 'Error: No text or filename.mp3 provided...'});
    }

    console.log(`Request from client:`);//${clientText.length}"; ${lang}; ${fpath}; ${chunk}`);
    
    const request = require('request');
    request('https://translate.google.com', (error) => {
        if (error) {
            isError = true; 
            console.log(0.0011, `isError = ${isError} ->`, error.message,'\n'); 
            return res.status(400).send({ message: 'No network found.. /No wifi !'});
        } else {
            // --- Server-Side Convert .mp3, .wav ---
            output_MP3 (clientText, lang, fname, chunk)
                .then (result => {
                    result = 'convert TTS to *.mp3';
                    // Send a response back to the client
                    res.json({
                        message : result,
                        path    : fname,
                        status  : 'ok',
                        result  : { chunk : chunk,
                            lang: lang,
                            size: clientText.length }
                        }); //res
                }) //then
                .then ( res => console.log(0.0022, res)); 
        } //else
    });
});

app.listen(port, () => {
    console.log(port,`Node.js server listening at http://localhost:${port}`);
    console.log('-----------------------\n');
});


/* ************* */
    async function output_MP3( text, lang, fpath, chunk ){
        console.log( chunk, `len=${text.length}, lang=${lang}, path=${fpath}, chunk=${chunk}`,'\n');
        console.log(1, 'Converting --->---> Please wait ---');

        var gtts = require('./node-gtts/index')(lang, true);
        try {
            gtts.save( fpath, text, function (err, res) {
                if (err) {
                    res = "ERROR";
                    console.error(chunk, res, err);
                    throw new Error(res, 'too much error...' + err);
                }
                console.warn(2, 'Success ------------------2');
                res = 'SUCCESS';
                console.log(chunk, `, ** ${res} -> Saved as: "${fpath}" -> chunk: ${chunk} \n`);
                return res;
            });

        } catch (er) {
            console.error(3, 'Error -----------------3');
            let errMess = `-> need Internet || ${er}`;
            console.warn( 'chunk: ', chunk, errMess, '\n' );
            return errMess; 
        }
    }