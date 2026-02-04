(function ($) {
    "use strict";

    // Spinner
    setTimeout(() => {
        if ($('#spinner').length) {
            $('#spinner').removeClass('show');
        }
    }, 1);

    // Back to top
    $(window).scroll(function () {
        if ($(this).scrollTop() > 300) {
            $('.back-to-top').fadeIn();
        } else {
            $('.back-to-top').fadeOut();
        }
    });

    $('.back-to-top').click(function () {
        $('html, body').animate({ scrollTop: 0 }, 1500, 'easeInOutExpo');
        return false;
    });

    // Sidebar
    $('.sidebar-toggler').click(function () {
        $('.sidebar, .content').toggleClass("open");
        return false;
    });

    // Calendar
    if ($('#calender').length) {
        $('#calender').datetimepicker({
            inline: true,
            format: 'L'
        });
    }

    // Owl carousel
    if ($(".testimonial-carousel").length) {
        $(".testimonial-carousel").owlCarousel({
            autoplay: true,
            smartSpeed: 1000,
            items: 1,
            dots: true,
            loop: true,
            nav: false
        });
    }

    // ==========================
    // CHART CONFIG (AMAN)
    // ==========================
    if (window.Chart) {
        Chart.defaults.color = "#6C7293";
        Chart.defaults.borderColor = "#000000";

        function safeChart(id, config) {
            const el = document.getElementById(id);
            if (el) {
                new Chart(el.getContext("2d"), config);
            }
        }

        safeChart("worldwide-sales", {
            type: "bar",
            data: {
                labels: ["2016", "2017", "2018", "2019", "2020", "2021", "2022"],
                datasets: [
                    { label: "USA", data: [15,30,55,65,60,80,95], backgroundColor: "rgba(235,22,22,.7)" },
                    { label: "UK", data: [8,35,40,60,70,55,75], backgroundColor: "rgba(235,22,22,.5)" },
                    { label: "AU", data: [12,25,45,55,65,70,60], backgroundColor: "rgba(235,22,22,.3)" }
                ]
            },
            options: { responsive: true }
        });

        safeChart("salse-revenue", {
            type: "line",
            data: {
                labels: ["2016","2017","2018","2019","2020","2021","2022"],
                datasets: [
                    { label: "Sales", data: [15,30,55,45,70,65,85], fill: true, backgroundColor: "rgba(235,22,22,.7)" },
                    { label: "Revenue", data: [99,135,170,130,190,180,270], fill: true, backgroundColor: "rgba(235,22,22,.5)" }
                ]
            },
            options: { responsive: true }
        });

        safeChart("line-chart", {
            type: "line",
            data: {
                labels: [50,60,70,80,90,100,110,120,130,140,150],
                datasets: [
                    { label: "Sales", data: [7,8,8,9,9,9,10,11,14,14,15], fill: false, backgroundColor: "rgba(235,22,22,.7)" }
                ]
            },
            options: { responsive: true }
        });

        safeChart("bar-chart", {
            type: "bar",
            data: {
                labels: ["Italy","France","Spain","USA","Argentina"],
                datasets: [{ data: [55,49,44,24,15], backgroundColor: "rgba(235,22,22,.7)" }]
            },
            options: { responsive: true }
        });

        safeChart("pie-chart", {
            type: "pie",
            data: {
                labels: ["Italy","France","Spain","USA","Argentina"],
                datasets: [{ data: [55,49,44,24,15], backgroundColor: "rgba(235,22,22,.7)" }]
            }
        });

        safeChart("doughnut-chart", {
            type: "doughnut",
            data: {
                labels: ["Italy","France","Spain","USA","Argentina"],
                datasets: [{ data: [55,49,44,24,15], backgroundColor: "rgba(235,22,22,.7)" }]
            }
        });
    }

})(jQuery);
