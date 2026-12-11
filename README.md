# Final Project - Interactive Data Visualization

## How Does Song Structure Vary?

**CS 4804 Final Project**  
Jack Hagerty, William Hanlon, Cole Lentini, and John Perveiler

Project Website: [https://songstructurevisualizer.onrender.com/](https://songstructurevisualizer.onrender.com/)

Screen Cast: [https://youtu.be/YCgKaSXwPUg](https://youtu.be/YCgKaSXwPUg)

Process Book PDF: [Process Book](public/DataVisFinalProcessBook.pdf)

## Overview

We started looking at song structure after one of our group members came across the Harmonix Set while looking into how songs were mapped for Guitar Hero. The dataset includes timestamps for the sections in 912 songs. By lining up the songs from 0% to 100% of their runtime, we could see which sections tend to appear at the same points, even in songs of different lengths.

Just before the halfway point, verse was the most common section. Looking at the full distribution, though, 381 songs were in a verse and 321 were already in a chorus. That difference shaped how we built the site. The tile strip shows the overall pattern, the stacked area chart shows how closely the songs follow it, and the two-song comparison lets users see where individual songs diverge. A chorus can appear almost immediately in one song and near the end of another. The remaining charts put those differences in context by showing how long sections typically last, how song length and structure vary by release year, and how tempo varies across genres.

## Using the site

- Song structure overview: Scroll through the text to highlight each section. Each tile shows the most common section at that point in a song. Hover over the stacked area chart beneath it to see what percentage of songs are in each section.
- Compare two songs: Use the dropdowns to choose songs or the arrow buttons to pick them at random. Both timelines run from 0% to 100% of the song’s length. Hover over a section to see its actual start time and duration.
- Song and section lengths: Hover over a point in the song-length scatterplot to identify the song. In the section-length box plots, hover over or tap an outlier to find which song has that unusually long or short section.
- Section trends by year: Click a section in the legend to keep it highlighted across years. Only years with at least ten songs are shown, so adjacent bars can be several years apart.
- Tempo by genre: Hover over a genre in the ridgeline plot to see its median BPM and how many songs contributed to its distribution.

## Run locally

In the project root terminal, run **npm ci**, and then **npm run dev**

The project will be at http://localhost:5173/, but if this is in use on your machine, vite will use a different port and tell you in the terminal

- README - The README file must give an overview of what you are handing in: which parts are your code, which parts are libraries, and so on. The README must contain URLs to your project websites and screencast videos. The README must also explain any non-obvious features of your interface.

## References

- [The Harmonix Set](https://github.com/urinieto/harmonixset) — song metadata and section annotations
- [MusicBrainz](https://musicbrainz.org/) — release-year data
- [The Pudding, Is the Love Song Dying?](https://pudding.cool/2024/11/love-songs/) — inspiration for the scrolling overview
- [D3 Graph Gallery, stacked area chart](https://d3-graph-gallery.com/graph/stackedarea_template.html) — chart implementation reference
