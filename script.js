
    // API endpoints

    const TENDER_API = "http://localhost:3000/api/tenders";
    const DISTRICT_API = "http://localhost:3000/api/districts";


    // Application state

    let currentPage = 1;
    let nextPage = null;
    let previousPage = null;
    let currentTenders = [];


    // HTML elements

    const tenderList = document.getElementById("tenderList");
    const message = document.getElementById("message");

    const categoryInput = document.getElementById("category");
    const districtInput = document.getElementById("district");
    const statusInput = document.getElementById("status");
    const projectTypeInput = document.getElementById("projectType");
    const searchInput = document.getElementById("search");
    const orderingInput = document.getElementById("ordering");


    // Fetch API data

    async function fetchAPI(url) {

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("API request failed: " + response.status);
        }

        return await response.json();
    }


    // Load districts

    async function loadDistricts() {

        try {

            const data = await fetchAPI(DISTRICT_API);

            const districts = data.results;

            districts.sort((a, b) =>
                a.title.localeCompare(b.title)
            );

            districts.forEach(district => {

                const option = document.createElement("option");

                option.value = district.id;
                option.textContent = district.title;

                districtInput.appendChild(option);

            });

        } catch (error) {

            console.error("District error:", error);

            message.textContent =
                "Unable to load districts. You can still browse tenders.";

        }

    }


    // Fetch tenders

    async function loadTenders(page = 1) {

        tenderList.replaceChildren();

        message.classList.remove("hidden");
        message.textContent = "Loading tenders...";

        try {

            const params = new URLSearchParams({

                ordering: orderingInput.value,
                page: page,
                status: "ALL"

            });

            // Category filter

            if (categoryInput.value) {
                params.set("category", categoryInput.value);
            }

            // District filter

            if (districtInput.value) {
                params.set("district", districtInput.value);
            }

            const data = await fetchAPI(
                `${TENDER_API}?${params.toString()}`
            );

            currentTenders = data.results;

            currentPage = data.page;
            nextPage = data.next;
            previousPage = data.previous;

            document.getElementById("totalCount").textContent =
                data.count.toLocaleString();

            document.getElementById("pageNumber").textContent =
                currentPage;

            document.getElementById("pageInfo").textContent =
                `Page ${currentPage}`;

            document.getElementById("previousBtn").disabled =
                !previousPage;

            document.getElementById("nextBtn").disabled =
                !nextPage;

            renderTenders();

        } catch (error) {

            console.error(error);

            message.textContent =
                "Unable to load tenders. Check your connection or API access.";

        }

    }


    // Check whether tender deadline has passed

    function isExpired(tender) {

        if (!tender.deadline) return false;

        return new Date(tender.deadline).getTime() < Date.now();

    }


    // Format date in Nepal time

    function formatDate(date) {

        if (!date) return "Not available";

        return new Intl.DateTimeFormat("en-GB", {

            timeZone: "Asia/Kathmandu",
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true

        }).format(new Date(date));

    }


    // Render tender cards

    function renderTenders() {

        tenderList.replaceChildren();

        const keyword = searchInput.value
            .trim()
            .toLowerCase();

        const status = statusInput.value;
        const projectType = projectTypeInput.value;

        const filtered = currentTenders.filter(tender => {

            const searchable = [

                tender.title,
                tender.reference,
                tender.office_name,
                tender.location

            ].join(" ").toLowerCase();

            const matchesSearch =
                searchable.includes(keyword);

            const expired = isExpired(tender);

            const matchesStatus =
                status === "ALL" ||
                (status === "OPEN" && !expired) ||
                (status === "EXPIRED" && expired);

            const matchesProject =
                !projectType ||
                tender.project_type === projectType;

            return matchesSearch &&
                   matchesStatus &&
                   matchesProject;

        });

        document.getElementById("loadedCount").textContent =
            filtered.length;

        document.getElementById("resultInfo").textContent =
            `${filtered.length} of ${currentTenders.length} tenders on this page`;

        if (filtered.length === 0) {

            message.textContent = "No matching tenders found.";

            message.classList.remove("hidden");

            return;

        }

        message.classList.add("hidden");

        filtered.forEach(tender => {

            const expired = isExpired(tender);

            const card = document.createElement("article");
            card.className = "tender";

            const badges = document.createElement("div");
            badges.className = "badges";

            const statusBadge = document.createElement("span");

            statusBadge.className =
                `badge ${expired ? "expired" : "open"}`;

            statusBadge.textContent =
                expired ? "Deadline Passed" : "Open";

            badges.appendChild(statusBadge);

            const categoryBadge = document.createElement("span");
            categoryBadge.className = "badge";
            categoryBadge.textContent =
                tender.category_name || tender.category || "Other";

            badges.appendChild(categoryBadge);

            const projectBadge = document.createElement("span");
            projectBadge.className = "badge";
            projectBadge.textContent = tender.project_type || "N/A";

            badges.appendChild(projectBadge);

            const title = document.createElement("h3");
            title.textContent = tender.title;

            const reference = document.createElement("p");
            reference.className = "reference";
            reference.textContent =
                `Reference: ${tender.reference || "N/A"}`;

            const office = document.createElement("p");
            office.textContent =
                tender.office_name || "Unknown organization";

            const meta = document.createElement("div");
            meta.className = "meta";

            const location = document.createElement("span");
            location.textContent =
                `📍 ${tender.location || "Location unavailable"}`;

            const method = document.createElement("span");
            method.textContent =
                `Method: ${tender.method || "N/A"}`;

            const deadline = document.createElement("span");
            deadline.textContent =
                `Deadline: ${formatDate(tender.deadline)}`;

            const published = document.createElement("span");
            published.textContent =
                `Published: ${formatDate(tender.publish_at)}`;

            meta.append(location, method, deadline, published);

            card.append(
                badges,
                title,
                reference,
                office,
                meta
            );

            tenderList.appendChild(card);

        });

    }


    // Apply filters

    document.getElementById("applyFilters")
        .addEventListener("click", () => {

            searchInput.value = "";

            loadTenders(1);

        });


    // Reset filters

    document.getElementById("resetFilters")
        .addEventListener("click", () => {

            categoryInput.value = "";
            districtInput.value = "";
            statusInput.value = "ALL";
            projectTypeInput.value = "";
            searchInput.value = "";
            orderingInput.value = "newest";

            loadTenders(1);

        });


    // Search currently loaded tenders

    searchInput.addEventListener("input", renderTenders);


    // Local filters

    statusInput.addEventListener("change", renderTenders);

    projectTypeInput.addEventListener("change", renderTenders);


    // Pagination

    document.getElementById("nextBtn")
        .addEventListener("click", () => {

            if (nextPage) {
                loadTenders(nextPage);
            }

        });


    document.getElementById("previousBtn")
        .addEventListener("click", () => {

            if (previousPage) {
                loadTenders(previousPage);
            }

        });


    // Initialize application

    async function initialize() {

        await loadDistricts();

        await loadTenders(1);

    }

    initialize();
