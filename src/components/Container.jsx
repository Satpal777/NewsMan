import { useState, useEffect } from 'react';
import React from 'react'
import newsContext from '../context/NewsContext';
import Card from './Card';
import { useContext } from 'react';
import Spinner from './Spinner';



export default function Container(props) {
  const [unfiltered, setUnfiltered] = useState([]);
  const [load, setload] = useState(true)
  let bgColors = ["#dcedc8", "#ffecec", "#b2eaf2"];


  const contextData = useContext(newsContext);
  


  const [error, setError] = useState("");
  const { country, category } = props;
  const { setOut } = contextData;

  useEffect(() => {
    const controller = new AbortController();
    const key = process.env.REACT_APP_API_KEY;
    if (!key) {
      setError("News is unavailable. Set REACT_APP_API_KEY locally and restart the app.");
      return;
    }

    async function update() {
      setload(true);
      setError("");
      try {
        const params = new URLSearchParams({ country, category, apiKey: key });
        const response = await fetch(`https://newsapi.org/v2/top-headlines?${params}`, {
          signal: controller.signal
        });
        if (!response.ok) throw new Error("News request failed");
        const data = await response.json();
        if (!Array.isArray(data.articles)) throw new Error("Missing articles");
        if (controller.signal.aborted) return;
        const articles = data.articles.filter(article => typeof article?.title === "string");
        setUnfiltered(articles);
        setOut(articles);
      } catch {
        if (!controller.signal.aborted) {
          setError("Unable to load headlines. Check your connection and NewsAPI settings, then refresh.");
        }
      } finally {
        if (!controller.signal.aborted) setload(false);
      }
    }

    update();
    return () => controller.abort();
  }, [country, category, setOut]);

  if (error) return <p role="alert" className="container alert alert-warning">{error}</p>;
  if (!load && !unfiltered.length) return <p className="container alert alert-info">No headlines available.</p>;
  var id = 0;
  return (

    <div className={`container bg-${props.mode} pt-3 d-flex flex-wrap align-items-center justify-content-center m-auto`}>

      {
        load && <Spinner />
      }

      {
         !contextData.filter.filter&&(unfiltered.map((e, i) => {
          var index = i % 3;
          var info = {
            title: e.title,
            desc: e.description == null ? "No descrption..." : e.description,
            imgurl: e.urlToImage == null ? "images/null" : e.urlToImage,
            id: id++
          };
          return <Card key={i} info={info} bgColors={bgColors[index]} />;
        }))
      }
      {
         contextData.filter.filter&&(contextData.output.map((e, i) => {
          var index = i % 3;
          var info = {
            title: e.title,
            desc: e.description == null ? "No descrption..." : e.description,
            imgurl: e.urlToImage == null ? "images/null" : e.urlToImage,
            id: id++
          };
          return <Card key={i} info={info} bgColors={bgColors[index]} />;
        }))
      }
    </div>
  );
}



