$(document).ready(function() {
    // Smooth scroll for anchor links
    $(".zak__btn").click(function() {
        var target = $(this).attr("href");
        var offset = $(target).offset().top;
        jQuery("html:not(:animated),body:not(:animated)").animate({
            scrollTop: offset
        }, 1000);
        return false;
    });

    // Initialize Owl Carousel
    $(function() {
        $(".owl-carousel").owlCarousel({
            items: 1,
            loop: true,
            nav: true,
            margin: 15
        });
        $(".owl-prev").empty();
        $(".owl-next").empty();
    });

    // Lazy load GIFs if any
    $(function() {
        var gifs = $("[data-gif]");
        $.each(gifs, function(i, el) {
            var src = $(el).data("gif");
            $(el).attr("src", src);
        });
    });
});