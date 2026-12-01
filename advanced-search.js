(function () {
    // ---------- Movie list (add new movies here) ----------
    const MOVIES = [
        { title: 'The Evil Dead', year: 1981, page: 'the-evil-dead.html', poster: 'assets/TheEvilDead.jpg',
          director: 'Sam Raimi',
          cast: 'Bruce Campbell, Ellen Sandweiss, Richard DeManincor, Betsy Baker, Theresa Tilly',
          genres: ['Supernatural'] },
        { title: 'Carrie', year: 1976, page: 'carrie.html', poster: 'assets/Carrie.jpg',
          director: 'Brian De Palma',
          cast: 'Sissy Spacek, Piper Laurie, Amy Irving, William Katt, John Travolta, Nancy Allen',
          genres: ['Supernatural', 'Psychological'] },
        { title: 'The Mist', year: 2007, page: 'the-mist.html', poster: 'assets/TheMist.jpg',
          director: 'Frank Darabont',
          cast: 'Thomas Jane, Marcia Gay Harden, Laurie Holden, Andre Braugher, Toby Jones',
          genres: ['Creature Feature'] },
        { title: 'Cloverfield', year: 2008, page: 'cloverfield.html', poster: 'assets/Cloverfield.jpg',
          director: 'Matt Reeves',
          cast: 'Lizzy Caplan, Jessica Lucas, T.J. Miller, Michael Stahl-David, Mike Vogel, Odette Yustman',
          genres: ['Found Footage', 'Creature Feature'] }
    ];
    // ------------------------------------------------------

    const form = document.querySelector('main form');
    if (!form) return;

    // Clear button also clears the results
    form.addEventListener('reset', function () {
        const old = document.getElementById('search-results');
        if (old) old.remove();
    });

    const params = new URLSearchParams(window.location.search);
    if (!Array.from(params.keys()).length) return;   // the form has not been submitted yet

    // Put the submitted choices back into the form
    Array.from(form.elements).forEach(function (el) {
        if (!el.name || !params.has(el.name)) return;
        if (el.type === 'checkbox') el.checked = true;
        else el.value = params.get(el.name);
    });

    const genre    = params.get('genre') || '';
    const decade   = params.get('decade') || '';
    const keyword  = (params.get('q') || '').trim().toLowerCase();
    const director = (params.get('director') || '').trim().toLowerCase();
    const actor    = (params.get('actor') || '').trim().toLowerCase();
    const sort     = params.get('sort') || 'relevance';

    function decadeOf(m) {
        return (Math.floor(m.year / 10) * 10) + 's';
    }

    function searchText(m) {
        return (m.title + ' ' + m.genres.join(' ') + ' ' + m.director + ' ' + m.cast).toLowerCase();
    }

    const results = MOVIES.filter(function (m) {
        if (genre && m.genres.indexOf(genre) === -1) return false;
        if (decade && decadeOf(m) !== decade) return false;
        if (keyword && searchText(m).indexOf(keyword) === -1) return false;
        if (director && m.director.toLowerCase().indexOf(director) === -1) return false;
        if (actor && m.cast.toLowerCase().indexOf(actor) === -1) return false;
        return true;
    });

    if (sort === 'title')  results.sort(function (a, b) { return a.title.localeCompare(b.title); });
    if (sort === 'newest') results.sort(function (a, b) { return b.year - a.year; });
    if (sort === 'oldest') results.sort(function (a, b) { return a.year - b.year; });

    // Build the results with DOM methods (the search text comes from the URL, so no raw HTML)
    const section = document.createElement('section');
    section.id = 'search-results';
    section.setAttribute('aria-live', 'polite');

    const heading = document.createElement('h3');
    heading.textContent = 'Results';
    section.appendChild(heading);

    const summary = document.createElement('p');
    if (results.length) {
        summary.textContent = 'Found ' + results.length + (results.length === 1 ? ' movie' : ' movies') +
            (genre ? ' in ' + genre : '') + '.';
    } else {
        summary.textContent = genre
            ? 'No movies found in ' + genre + ' yet.'
            : 'No movies matched your search.';
    }
    section.appendChild(summary);

    if (results.length) {
        const list = document.createElement('ul');
        list.className = 'gallery';
        results.forEach(function (m) {
            const label = m.title + ' (' + m.year + ')';

            const li = document.createElement('li');
            const fig = document.createElement('figure');
            const link = document.createElement('a');
            link.href = m.page;
            const img = document.createElement('img');
            img.src = m.poster;
            img.alt = 'Poster for ' + label;
            img.loading = 'lazy';
            link.appendChild(img);
            const cap = document.createElement('figcaption');
            cap.textContent = label;

            fig.appendChild(link);
            fig.appendChild(cap);
            li.appendChild(fig);
            list.appendChild(li);
        });
        section.appendChild(list);
    }

    form.insertAdjacentElement('afterend', section);
    section.scrollIntoView();
})();
