import { RootState } from "@/store";
import * as React from "react";
import Svg, { SvgProps, Path, Mask, G, Line, Defs, LinearGradient, Stop, Rect, Text as SvgText, Circle } from "react-native-svg";
import { useSelector } from "react-redux";

interface GameRoomCardSvgProps extends SvgProps {
    isDarkTheme?: boolean;
    primary?: string;
    secondary?: string;
}


export const GameRoomCardSvg = ({
    isDarkTheme,
    primary,
    secondary,
    ...props
}: GameRoomCardSvgProps) => (
    <Svg width={400} height={248} viewBox="0 0 330 248" fill="none" {...props}>

        {/* MAIN SHAPE */}
        <Path
            d="M93.8506 11L102.712 21.9346L102.862 22.1201H222.668L222.817 21.9277L231.319 11H299.731L322.5 32.2617V236.167L311.262 247H0.5V21.832L11.7383 11H93.8506Z"
            stroke={props.stroke || "white"}
            fill={
                isDarkTheme
                    ? "url(#paint0_linear_1305_3441)" // show gradient in dark mode
                    : "transparent" // or any solid color
            }
        />

        <Path
            d="M248.217 10.7109L234.145 0.5H89.0873L75.0547 10.6818"
            stroke={props.stroke || "white"}
        />

        <Path
            d="M236.711 10.0996H231.298L222.277 19.9905H227.69L236.711 10.0996Z"
            fill={props.fill || "#9E1D1D"}
        />

        <Path
            d="M89.4883 10.0996H94.9009L103.922 19.9905H98.5093L89.4883 10.0996Z"
            fill={props.fill || "#9E1D1D"}
        />

        {isDarkTheme && (
            <Defs>
                <LinearGradient
                    id="paint0_linear_1305_3441"
                    x1={0}
                    y1={20}
                    x2={277.5}
                    y2={256.5}
                    gradientUnits="userSpaceOnUse"
                >
                    <Stop offset={0.508249} stopColor={primary || "#000"} stopOpacity={0.3} />
                    <Stop offset={0.608249} stopColor={secondary || "#9E1D1D"} stopOpacity={0.3} />
                </LinearGradient>
            </Defs>
        )}
    </Svg>
);




export const GameRoomTopTabSvg = (props: SvgProps) => (
    <Svg
        width={346}
        height={40}
        viewBox="0 0 346 40"
        fill="none"
        {...props}
    >
        <Mask id="path-1-inside-1_1256_694" fill="white">
            <Path d="M93.084 0H258.084V40H93.084V0Z" />
        </Mask>
        <Path
            d="M258.084 40V39H93.084V40V41H258.084V40Z"
            fill="white"
            mask="url(#path-1-inside-1_1256_694)"
        />
        <Path d="M93.3213 0.5L143.963 39.5H0.5V0.5H93.3213Z" stroke={props.stroke || "white"} />
        <Path d="M255.635 0.5L207.089 39.5H344.584V0.5H255.635Z" stroke={props.stroke || "white"} />
    </Svg>
)


export const VSIcon = (props: SvgProps) => (
    <Svg
        width={50}
        height={50}
        viewBox="0 0 50 50"
        fill="none"
        {...props}
    >
        <Path
            d="M24.1564 3.92285L14.6113 20.6613L10.1726 4.24961L10.0834 3.92285H0.705238L8.75642 33.8464L8.719 33.9408H5.63899L0 50.0003L9.30046 38.2448H13.1461L13.7478 37.1828L15.4403 34.191H15.449L28.7045 10.9659L32.7257 3.92285H24.1564ZM11.0995 36.7897L2.13874 4.6657L11.8479 35.9856L12.8612 36.7897H11.0995ZM14.1421 25.8613L9.28607 4.4768L14.1939 22.6908L24.758 4.4768L14.1421 25.8613Z"
            fill={props.fill || "#9E1D1D"}
        />
        <Path
            d="M34.2719 25.3081C34.4331 25.2877 34.6 25.2877 34.7727 25.3132C35.2621 25.3796 35.737 25.4587 36.2005 25.5506C42.6253 26.7938 46.2983 29.9363 46.3011 29.9414L50 23.4676C48.2355 22.0508 44.8763 19.9014 39.8965 18.9747C39.8965 18.9747 38.2672 18.6327 37.4181 18.4846L38.3363 16.0569H41.4163L47.0553 0L37.7549 11.7529H33.9092L29.8044 19.0054L26.9259 24.093L22.162 32.438C23.0227 33.5434 24.0474 34.4292 25.2333 35.1031C25.8436 35.4503 26.5373 35.8077 27.3088 36.1753C28.0572 36.5352 28.8862 36.9028 29.7872 37.2832C30.4492 37.5665 31.0393 37.8295 31.5546 38.0745C31.7906 38.1894 32.0122 38.2992 32.2195 38.4038C32.8182 38.7127 33.2183 39.2718 33.2212 39.8844V39.8998C33.2212 40.88 32.4325 41.8322 31.3991 41.9573C31.2408 41.9777 31.071 41.9777 30.9011 41.9547C30.4118 41.8858 29.9368 41.8067 29.4763 41.7173C23.0514 40.4741 19.3756 37.3291 19.3727 37.324L18.3883 39.0497L15.6738 43.7978C17.4384 45.2146 20.8033 47.3666 25.786 48.2933C25.8551 48.306 25.9271 48.3213 25.9962 48.3341C26.0163 48.3341 26.0336 48.3392 26.0537 48.3443C28.3796 48.7502 31.0508 48.888 34.0675 48.569C34.6892 48.4898 35.2909 48.3877 35.8694 48.2601C36.7647 48.0635 37.6052 47.8057 38.391 47.4917C40.4808 46.6493 42.0784 45.4903 43.1895 44.0046C44.2977 42.524 44.8533 40.857 44.8533 39.0037C44.8533 37.3802 44.4215 36.0042 43.5522 34.8785C43.5378 34.8606 43.5263 34.8427 43.5148 34.8274C42.6512 33.7246 41.6265 32.8363 40.4405 32.1623C39.8245 31.8126 39.125 31.4526 38.345 31.0825C36.0047 30.0588 33.8689 29.2624 33.8689 29.2624C33.4716 29.1118 33.1291 28.8641 32.8844 28.5553C32.611 28.2208 32.4527 27.8124 32.4527 27.3682C32.4527 26.388 33.2414 25.4358 34.2719 25.3081ZM16.6554 43.5477L19.5166 38.4345L17.5218 43.637C17.5218 43.637 22.9046 48.1095 31.7071 48.0967C31.7071 48.0967 22.1303 48.5868 16.6554 43.5477ZM32.8297 37.8473L26.9864 35.1337C23.3249 33.6787 23.2242 31.9402 23.2242 31.9402L31.2264 18.1017L24.2259 31.9045C24.2259 31.9045 24.1251 32.8286 27.185 34.5313C30.1498 36.1804 32.6772 37.7503 32.8297 37.8473Z"
            fill={props.fill || "#9E1D1D"}
        />
        <Path
            d="M37.6159 0.407227C29.2912 16.5509 20.1433 32.6002 10.4082 48.1082C18.7271 31.9645 27.8836 15.9204 37.6159 0.407227Z"
            fill={props.fill || "#9E1D1D"}
        />
    </Svg>
);



export const GameRoomButtonSvg = (props: SvgProps) => (
    <Svg
        width={267}
        height={60}
        viewBox="0 0 267 60"
        fill="none"
        {...props}
    >
        <G filter="url(#filter0_di_1256_635)">
            <Path
                d="M28.7121 50H238.288L257 24L238.288 10H28.7121L10 24L28.7121 50Z"
                fill={props.fill || "#9E1D1D"}
            />
            <Path
                d="M238.121 10.5L256.307 24.1055L238.031 49.5H28.9688L10.6924 24.1055L28.8789 10.5H238.121Z"
                stroke={props.stroke || "#9E1D1D"}
            />
        </G>
        <Line
            x1={66}
            y1={10}
            x2={66}
            y2={50}
            stroke={props.stroke || "url(#paint0_linear_1256_635)"}
            strokeOpacity={0.4}
            strokeWidth={112}
            strokeDasharray="1 1"
        />
        <Path d="M242.03 13H24.9697L28.7121 10H238.288L242.03 13Z" fill={props.fill || "#FFB1B1"} />
        <Path d="M51.167 49.4998H214.898" stroke="url(#paint1_linear_1256_635)" />
        <Defs>
            <LinearGradient
                id="paint0_linear_1256_635"
                x1={10}
                y1={25.9993}
                x2={122}
                y2={25.4998}
                gradientUnits="userSpaceOnUse"
            >
                <Stop stopColor={props.fill || "#9E1D1D"} stopOpacity={0} />
                <Stop offset={0.518362} stopColor={props.fill || "#9E1D1D"} />
                <Stop offset={1} stopColor={props.fill || "#9E1D1D"} stopOpacity={0} />
            </LinearGradient>
            <LinearGradient
                id="paint1_linear_1256_635"
                x1={37.1329}
                y1={48.9997}
                x2={215.834}
                y2={48.9993}
                gradientUnits="userSpaceOnUse"
            >
                <Stop stopColor={props.fill || "#9E1D1D"} />
                <Stop offset={0.517345} stopColor={props.fill || "#EC7272"} />
                <Stop offset={1} stopColor={props.fill || "#9E1D1D"} />
            </LinearGradient>
        </Defs>
    </Svg>
);





export const GameRoomCardSvg2 = (props: SvgProps, primary?: any, secondary?: any) => {
    const { isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    return (
        <Svg
            width={323}
            height={248}
            viewBox="0 0 323 248"
            fill="none"
            {...props}
        >
            <Path
                d="M89.4882 0.5L67.8379 16.2091V37.7364H256.196V16.2091L234.546 0.5H89.4882Z"
                fill="#0C0F14"
            />
            <Path
                d="M93.8506 11L102.712 21.9346L102.862 22.1201H222.668L222.817 21.9277L231.319 11H299.731L322.5 32.2617V236.167L311.262 247H0.5V21.832L11.7383 11H93.8506Z"
                fill="url(#paint0_linear_1305_3441)"
                stroke="white"
            />
            <Path
                d="M248.217 10.7109L234.145 0.5H89.0873L75.0547 10.6818"
                stroke="white"
            />
            <Path
                d="M236.711 10.0996H231.298L222.277 19.9905H227.69L236.711 10.0996Z"
                fill="#9E1D1D"
            />
            <Path
                d="M89.4883 10.0996H94.9009L103.922 19.9905H98.5093L89.4883 10.0996Z"
                fill="#9E1D1D"
            />
            <Defs>
                <LinearGradient
                    id="paint0_linear_1305_3441"
                    x1={-8.2878e-7}
                    y1={20}
                    x2={277.5}
                    y2={256.5}
                    gradientUnits="userSpaceOnUse"
                >
                    <Stop offset={0.508249} stopColor={primary || "#000000"} stopOpacity={0.3} />
                    <Stop offset={0.608249} stopColor={secondary || "#9E1D1D"} stopOpacity={0.3} />
                </LinearGradient>
            </Defs>
        </Svg>
    );
};


// export const RedDivider = ({ color = "#A52A2A" }) => {
//     return (
//         <Svg width="100%" height="20">
//             <Line
//                 x1="15%"
//                 y1="10"
//                 x2="85%"
//                 y2="10"
//                 stroke={color}
//                 strokeWidth="2"
//                 strokeLinecap='round'
//             />
//         </Svg>
//     );
// };


export const RedDivider = (props: SvgProps) => (
    <Svg
        width="85%"
        height={4}
        viewBox="0 0 247 4"
        fill="none"
        style={{ alignSelf: 'center' }}
        {...props}
    >
        <Line
            y1={1.63965}
            x2={246.814}
            y2={1.63965}
            stroke={props.stroke || "#9E1D1D"}
            strokeOpacity={1}
            strokeWidth={1.3}

        />
        <Rect width={0.721678} height={3.20945} fill={props.fill || "#9E1D1D"} strokeWidth={2} />
        <Rect
            x={0.18042}
            y={0.18042}
            width={0.360839}
            height={2.84861}
            stroke={props.stroke || "#9E1D1D"}
            strokeOpacity={1}
            strokeWidth={2}
        />
        <Rect x={246.092} width={0.721678} height={3.20945} fill={props.fill || "#9E1D1D"} />
        <Rect
            x={246.272}
            y={0.18042}
            width={0.360839}
            height={2.84861}
            stroke={props.stroke || "#9E1D1D"}
            strokeOpacity={1}
            strokeWidth={2}
        />
    </Svg>
);

export const TimerIcon = (props: SvgProps) => (
    <Svg
        width={30}
        height={30}
        viewBox="0 0 24 24"
        fill="none"
        {...props}
    >
        <Path d="M12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20Z" stroke={props.fill || "#9E1D1D"} strokeWidth="1.5" />
        <Path d="M12 7V12L15 15" stroke={props.fill || "#9E1D1D"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M17 2L20 5" stroke={props.fill || "#9E1D1D"} strokeWidth="1.5" strokeLinecap="round" />
        <Path d="M7 2L4 5" stroke={props.fill || "#9E1D1D"} strokeWidth="1.5" strokeLinecap="round" />
        <G transform="translate(14, 14)">

        </G>
    </Svg>
);


export const LightningIcon = (props: SvgProps) => (
    <Svg
        width={24}
        height={39}
        viewBox="0 0 24 39"
        fill="none"
        {...props}
    >
        <Path
            d="M23.9481 0H11.0481L2.69168 17.016H8.91258L0 38.9985L20.6364 12.1271H14.4155L23.9481 0Z"
            fill="#FFE000"
        />
        <Path
            d="M23.9481 0H21.4209L12.1848 13.2443H17.7797L0 38.9985L20.6364 12.1271H14.4155L23.9481 0Z"
            fill="#FFB600"
        />
    </Svg>
);
